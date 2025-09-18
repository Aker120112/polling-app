import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
	return (
		<main className="container mx-auto max-w-3xl p-6">
			<div className="mb-8 space-y-2">
				<h1 className="text-2xl font-bold">Polling App</h1>
				<p className="text-gray-600">Scaffolded routes for auth and polls.</p>
			</div>
			<div className="grid gap-6 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Authentication</CardTitle>
						<CardDescription>Login or create a new account.</CardDescription>
					</CardHeader>
					<CardContent className="flex gap-3">
						<Button asChild>
							<Link href="/auth/login">Login</Link>
						</Button>
						<Button variant="outline" asChild>
							<Link href="/auth/register">Register</Link>
						</Button>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Polls</CardTitle>
						<CardDescription>Browse polls or create a new one.</CardDescription>
					</CardHeader>
					<CardContent className="flex gap-3">
						<Button asChild>
							<Link href="/polls">View Polls</Link>
						</Button>
						<Button variant="outline" asChild>
							<Link href="/polls/new">Create Poll</Link>
						</Button>
					</CardContent>
				</Card>
			</div>
		</main>
	)
}


