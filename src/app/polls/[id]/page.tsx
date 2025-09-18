import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { castVoteAction } from './actions'
import { ResultsClient } from './ResultsClient'
import { QrCode } from '@/components/QrCode'

interface Params {
	params: { id: string }
}

export default async function PollDetailPage({ params }: Params) {
	const supabase = createSupabaseServerClient()
	const { data: poll } = await supabase
		.from('polls')
		.select('id, question, poll_options(id, label, position)')
		.eq('id', params.id)
		.single()

	if (!poll) {
		return <div className="p-4">Poll not found.</div>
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
					<ResultsClient pollId={poll.id} options={(poll as any).poll_options} />
					<div className="pt-4">
						<Label>Share & vote via QR</Label>
						<div className="mt-2">
							<QrCode value={`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/p/${(poll as any).slug ?? ''}`} size={184} />
						</div>
					</div>
				</CardContent>
				<CardFooter>
					<Button type="submit" className="w-full">Vote</Button>
				</CardFooter>
			</form>
		</Card>
	)
}


