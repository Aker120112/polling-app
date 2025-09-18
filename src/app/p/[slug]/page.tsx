import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { castVoteAction } from '@/app/polls/[id]/actions'

interface Params {
	params: { slug: string }
}

export default async function PublicPollPage({ params }: Params) {
	const supabase = createSupabaseServerClient()
	const { data: poll } = await supabase
		.from('polls')
		.select('id, question, slug, poll_options(id, label, position)')
		.eq('slug', params.slug)
		.single()

	if (!poll) {
		return (
			<div className="p-4">
				<p>Poll not found.</p>
				<p className="mt-2 text-sm text-gray-600">
					Go back to <Link href="/polls" className="underline">polls</Link>
				</p>
			</div>
		)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>{poll.question}</CardTitle>
			</CardHeader>
			<form action={castVoteAction}>
				<input type="hidden" name="pollId" value={poll.id} />
				<CardContent className="grid gap-3">
					<Label>Choose an option</Label>
					<div className="grid gap-2">
						{(poll as any).poll_options
							.slice()
							.sort((a: any, b: any) => a.position - b.position)
							.map((o: any) => (
								<label key={o.id} className="flex items-center gap-2">
									<input type="radio" name="optionId" value={o.id} required />
									<span>{o.label}</span>
								</label>
							))}
					</div>
				</CardContent>
				<CardFooter>
					<Button type="submit" className="w-full">Vote</Button>
				</CardFooter>
			</form>
		</Card>
	)
}


