import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createPollAction } from './actions'

export default function NewPollPage() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Create a new poll</CardTitle>
			</CardHeader>
			<form action={createPollAction}>
				<CardContent className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="question">Question</Label>
						<Input id="question" name="question" placeholder="What is your favorite..." required />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="option1">Option 1</Label>
						<Input id="option1" name="option1" placeholder="First option" required />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="option2">Option 2</Label>
						<Input id="option2" name="option2" placeholder="Second option" required />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="option3">Option 3 (optional)</Label>
						<Input id="option3" name="option3" placeholder="Third option" />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="option4">Option 4 (optional)</Label>
						<Input id="option4" name="option4" placeholder="Fourth option" />
					</div>
				</CardContent>
				<CardFooter>
					<Button type="submit" className="w-full">Create poll</Button>
				</CardFooter>
			</form>
		</Card>
	)
}


