export default function AuthLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="mx-auto max-w-md p-6">
			<div className="mb-6 text-center">
				<h2 className="text-xl font-semibold">Authentication</h2>
				<p className="text-sm text-gray-600">Sign in or create an account.</p>
			</div>
			{children}
		</div>
	)
}


