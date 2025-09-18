import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signUpAction } from '@/app/auth/actions'

export default function RegisterPage() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Create account</CardTitle>
			</CardHeader>
			<form action={signUpAction}>
				<CardContent className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="name">Name</Label>
						<Input id="name" name="name" placeholder="Jane Doe" />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="email">Email</Label>
						<Input id="email" name="email" type="email" placeholder="you@example.com" required />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="password">Password</Label>
						<Input id="password" name="password" type="password" required />
					</div>
				</CardContent>
				<CardFooter>
					<Button type="submit" className="w-full">Create account</Button>
				</CardFooter>
			</form>
		</Card>
	)
}


