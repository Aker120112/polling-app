import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function PollsIndexPage() {
	return (
		<div className="space-y-3 p-2">
			<h2 className="text-xl font-semibold">Polls</h2>
			<p className="text-gray-600">List of polls will appear here.</p>
			<Button asChild>
				<Link href="/polls/new">Create new poll</Link>
			</Button>
		</div>
	)
}


