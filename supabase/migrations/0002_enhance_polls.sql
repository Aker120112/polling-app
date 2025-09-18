-- Add new columns to polls table for enhanced features
ALTER TABLE public.polls 
ADD COLUMN IF NOT EXISTS voting_type text NOT NULL DEFAULT 'single' CHECK (voting_type IN ('single', 'multiple', 'ranked')),
ADD COLUMN IF NOT EXISTS password text NULL,
ADD COLUMN IF NOT EXISTS allow_anonymous boolean NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS max_votes_per_option integer NULL,
ADD COLUMN IF NOT EXISTS description text NULL;

-- Add new columns to votes table for ranked voting
ALTER TABLE public.votes 
ADD COLUMN IF NOT EXISTS rank integer NULL,
ADD COLUMN IF NOT EXISTS voter_ip text NULL,
ADD COLUMN IF NOT EXISTS voter_user_agent text NULL;

-- Create index for better performance on voting queries
CREATE INDEX IF NOT EXISTS idx_votes_poll_option ON public.votes (poll_id, option_id);
CREATE INDEX IF NOT EXISTS idx_votes_rank ON public.votes (poll_id, rank) WHERE rank IS NOT NULL;

-- Update RLS policies for new columns
DROP POLICY IF EXISTS "insert vote" ON public.votes;
CREATE POLICY "insert vote" ON public.votes FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.polls p
    JOIN public.poll_options o ON o.poll_id = p.id AND o.id = votes.option_id
    WHERE p.id = votes.poll_id
      AND (p.is_public OR p.owner_id = auth.uid())
      AND (p.expires_at IS NULL OR now() < p.expires_at)
      AND (p.allow_anonymous OR auth.uid() IS NOT NULL)
  )
);

-- Add policy for password-protected polls
CREATE POLICY IF NOT EXISTS "read password protected polls" ON public.polls FOR SELECT
USING (
  is_public OR 
  owner_id = auth.uid() OR 
  (password IS NOT NULL AND password = current_setting('app.poll_password', true))
);

-- Create function to check if user can vote
CREATE OR REPLACE FUNCTION can_user_vote(poll_id uuid, user_id uuid DEFAULT NULL, fingerprint text DEFAULT NULL)
RETURNS boolean AS $$
DECLARE
  poll_record public.polls%ROWTYPE;
  existing_vote_count integer;
BEGIN
  -- Get poll details
  SELECT * INTO poll_record FROM public.polls WHERE id = poll_id;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Check if poll is expired
  IF poll_record.expires_at IS NOT NULL AND poll_record.expires_at < now() THEN
    RETURN false;
  END IF;
  
  -- Check if poll allows anonymous voting
  IF user_id IS NULL AND fingerprint IS NULL AND NOT poll_record.allow_anonymous THEN
    RETURN false;
  END IF;
  
  -- Check existing votes based on voting type
  IF poll_record.voting_type = 'single' THEN
    -- Single choice: one vote per user/fingerprint
    SELECT COUNT(*) INTO existing_vote_count
    FROM public.votes 
    WHERE votes.poll_id = poll_id 
      AND (votes.voter_user_id = user_id OR votes.voter_fingerprint = fingerprint);
    
    RETURN existing_vote_count = 0;
  ELSIF poll_record.voting_type = 'multiple' THEN
    -- Multiple choice: check max votes per option if set
    IF poll_record.max_votes_per_option IS NOT NULL THEN
      -- This would need to be checked at the option level
      RETURN true; -- Simplified for now
    END IF;
    RETURN true;
  ELSIF poll_record.voting_type = 'ranked' THEN
    -- Ranked choice: one complete ranking per user/fingerprint
    SELECT COUNT(*) INTO existing_vote_count
    FROM public.votes 
    WHERE votes.poll_id = poll_id 
      AND (votes.voter_user_id = user_id OR votes.voter_fingerprint = fingerprint);
    
    RETURN existing_vote_count = 0;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create view for poll statistics
CREATE OR REPLACE VIEW poll_stats AS
SELECT 
  p.id,
  p.question,
  p.voting_type,
  p.created_at,
  p.expires_at,
  p.is_public,
  COUNT(DISTINCT v.id) as total_votes,
  COUNT(DISTINCT CASE WHEN v.voter_user_id IS NOT NULL THEN v.voter_user_id ELSE v.voter_fingerprint END) as unique_voters,
  COUNT(DISTINCT po.id) as option_count
FROM public.polls p
LEFT JOIN public.votes v ON v.poll_id = p.id
LEFT JOIN public.poll_options po ON po.poll_id = p.id
GROUP BY p.id, p.question, p.voting_type, p.created_at, p.expires_at, p.is_public;
