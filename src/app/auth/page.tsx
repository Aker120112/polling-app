import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function AuthIndexPage() {
	return (
		<div className="space-y-3">
			<p className="text-gray-700">Choose an option below:</p>
			<div className="flex gap-3">
				<Button asChild>
					<Link href="/auth/login">Login</Link>
				</Button>
				<Button variant="outline" asChild>
					<Link href="/auth/register">Register</Link>
				</Button>
			</div>
		</div>
	)
}


