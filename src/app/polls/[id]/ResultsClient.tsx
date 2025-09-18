'use client'
import { useEffect, useMemo, useState } from 'react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { PollChart } from '@/components/charts/PollChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart3, PieChart } from 'lucide-react'

type Option = { id: string; label: string; position: number }
type Vote = { option_id: string; rank?: number }

interface ResultsClientProps {
	pollId: string
	options: Option[]
	votingType: 'single' | 'multiple' | 'ranked'
	showChart?: boolean
}

export function ResultsClient({ pollId, options, votingType, showChart = true }: ResultsClientProps) {
	const supabase = useMemo(() => createSupabaseBrowserClient(), [])
	const [counts, setCounts] = useState<Record<string, number>>(() => {
		const init: Record<string, number> = {}
		for (const o of options) init[o.id] = 0
		return init
	})
	const [totalVotes, setTotalVotes] = useState(0)
	const [chartType, setChartType] = useState<'bar' | 'pie'>('bar')
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		let isMounted = true
		
		async function fetchInitial() {
			setIsLoading(true)
			const { data } = await supabase
				.from('votes')
				.select('option_id, rank')
				.eq('poll_id', pollId)
			
			const next: Record<string, number> = { ...counts }
			let total = 0
			
			for (const v of (data as Vote[] | null) ?? []) {
				next[v.option_id] = (next[v.option_id] ?? 0) + 1
				total++
			}
			
			if (isMounted) {
				setCounts(next)
				setTotalVotes(total)
				setIsLoading(false)
			}
		}
		
		fetchInitial()

		const channel = supabase
			.channel(`realtime:votes:${pollId}`)
			.on('postgres_changes', { 
				event: 'INSERT', 
				schema: 'public', 
				table: 'votes', 
				filter: `poll_id=eq.${pollId}` 
			}, payload => {
				const optionId = (payload.new as any).option_id as string
				setCounts(prev => ({ ...prev, [optionId]: (prev[optionId] ?? 0) + 1 }))
				setTotalVotes(prev => prev + 1)
			})
			.subscribe()

		return () => {
			isMounted = false
			supabase.removeChannel(channel)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [pollId])

	const sortedOptions = options
		.slice()
		.sort((a, b) => a.position - b.position)
		.map(option => ({
			...option,
			voteCount: counts[option.id] ?? 0
		}))

	if (isLoading) {
		return (
			<Card>
				<CardContent className="pt-6">
					<div className="space-y-3">
						{options.map((_, index) => (
							<div key={index} className="animate-pulse">
								<div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card id="poll-results">
			<CardHeader>
				<div className="flex items-center justify-between">
					<CardTitle>Results</CardTitle>
					{showChart && (
						<div className="flex gap-2">
							<Button
								variant={chartType === 'bar' ? 'default' : 'outline'}
								size="sm"
								onClick={() => setChartType('bar')}
							>
								<BarChart3 className="h-4 w-4" />
							</Button>
							<Button
								variant={chartType === 'pie' ? 'default' : 'outline'}
								size="sm"
								onClick={() => setChartType('pie')}
							>
								<PieChart className="h-4 w-4" />
							</Button>
						</div>
					)}
				</div>
			</CardHeader>
			<CardContent className="space-y-6">
				{/* Chart Visualization */}
				{showChart && totalVotes > 0 && (
					<PollChart 
						options={sortedOptions} 
						totalVotes={totalVotes} 
						chartType={chartType}
					/>
				)}

				{/* Detailed Results */}
				<div className="space-y-3">
					<div className="text-sm text-gray-600 mb-4">
						Total votes: <span className="font-semibold">{totalVotes}</span>
					</div>
					
					{sortedOptions.map(option => {
						const percentage = totalVotes > 0 ? Math.round((option.voteCount / totalVotes) * 100) : 0
						return (
							<div key={option.id} className="space-y-2">
								<div className="flex items-center justify-between">
									<span className="font-medium">{option.label}</span>
									<span className="text-sm text-gray-600">
										{option.voteCount} votes ({percentage}%)
									</span>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div 
										className="bg-blue-600 h-2 rounded-full transition-all duration-300"
										style={{ width: `${percentage}%` }}
									></div>
								</div>
							</div>
						)
					})}
				</div>

				{/* Voting Type Info */}
				{votingType === 'ranked' && (
					<div className="text-xs text-gray-500 bg-gray-50 p-3 rounded">
						<strong>Ranked Choice Voting:</strong> Results show first-choice preferences. 
						Ranked choice calculations would be implemented for final results.
					</div>
				)}
			</CardContent>
		</Card>
	)
}


