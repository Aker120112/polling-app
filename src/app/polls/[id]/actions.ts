'use server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export async function castVoteAction(formData: FormData) {
	const pollId = String(formData.get('pollId') || '')
	const optionId = String(formData.get('optionId') || '')
	const optionIds = formData.getAll('optionIds') as string[]
	const rankedOptions = formData.getAll('rankedOptions') as string[]
	
	if (!pollId) {
		return { ok: false as const, error: 'Missing poll ID' }
	}

	const supabase = createSupabaseServerClient()
	const headersList = headers()
	const userAgent = headersList.get('user-agent') || ''
	const forwardedFor = headersList.get('x-forwarded-for')
	const realIp = headersList.get('x-real-ip')
	const clientIp = forwardedFor?.split(',')[0] || realIp || 'unknown'

	// Get current user
	const { data: { user } } = await supabase.auth.getUser()
	
	// Get poll details to determine voting type
	const { data: poll } = await supabase
		.from('polls')
		.select('voting_type, expires_at, allow_anonymous')
		.eq('id', pollId)
		.single()

	if (!poll) {
		return { ok: false as const, error: 'Poll not found' }
	}

	// Check if poll is expired
	if (poll.expires_at && new Date(poll.expires_at) < new Date()) {
		return { ok: false as const, error: 'This poll has expired' }
	}

	// Check if user can vote (prevent duplicate voting)
	const voterFingerprint = user ? null : `anon_${clientIp}_${userAgent.slice(0, 50)}`
	
	const { data: existingVotes } = await supabase
		.from('votes')
		.select('id')
		.eq('poll_id', pollId)
		.or(`voter_user_id.eq.${user?.id},voter_fingerprint.eq.${voterFingerprint}`)

	if (existingVotes && existingVotes.length > 0 && poll.voting_type === 'single') {
		return { ok: false as const, error: 'You have already voted on this poll' }
	}

	let votesToInsert: any[] = []

	if (poll.voting_type === 'single' && optionId) {
		votesToInsert.push({
			poll_id: pollId,
			option_id: optionId,
			voter_user_id: user?.id || null,
			voter_fingerprint: voterFingerprint,
			voter_ip: clientIp,
			voter_user_agent: userAgent
		})
	} else if (poll.voting_type === 'multiple' && optionIds.length > 0) {
		votesToInsert = optionIds.map(optId => ({
			poll_id: pollId,
			option_id: optId,
			voter_user_id: user?.id || null,
			voter_fingerprint: voterFingerprint,
			voter_ip: clientIp,
			voter_user_agent: userAgent
		}))
	} else if (poll.voting_type === 'ranked' && rankedOptions.length > 0) {
		votesToInsert = rankedOptions.map(rankedOption => {
			const [rank, optionId] = rankedOption.split(':')
			return {
				poll_id: pollId,
				option_id: optionId,
				rank: parseInt(rank),
				voter_user_id: user?.id || null,
				voter_fingerprint: voterFingerprint,
				voter_ip: clientIp,
				voter_user_agent: userAgent
			}
		})
	} else {
		return { ok: false as const, error: 'Invalid voting data' }
	}

	if (votesToInsert.length === 0) {
		return { ok: false as const, error: 'No valid votes to submit' }
	}

	const { error } = await supabase.from('votes').insert(votesToInsert)
	if (error) {
		console.error('Voting error:', error)
		return { ok: false as const, error: 'Failed to submit vote' }
	}

	revalidatePath(`/polls/${pollId}`)
	revalidatePath(`/p/${pollId}`)
	return { ok: true as const }
}


