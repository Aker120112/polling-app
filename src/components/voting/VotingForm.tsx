'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { castVoteAction } from '@/app/polls/[id]/actions'

interface PollOption {
  id: string
  label: string
  position: number
}

interface VotingFormProps {
  pollId: string
  options: PollOption[]
  votingType: 'single' | 'multiple' | 'ranked'
  hasVoted: boolean
  isExpired: boolean
}

export function VotingForm({ pollId, options, votingType, hasVoted, isExpired }: VotingFormProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [rankedOptions, setRankedOptions] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showThankYou, setShowThankYou] = useState(false)

  const sortedOptions = options.slice().sort((a, b) => a.position - b.position)

  const handleSingleChoice = (value: string) => {
    setSelectedOptions([value])
  }

  const handleMultipleChoice = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedOptions(prev => [...prev, optionId])
    } else {
      setSelectedOptions(prev => prev.filter(id => id !== optionId))
    }
  }

  const handleRankedChoice = (optionId: string, rank: number) => {
    setRankedOptions(prev => {
      const newRanked = [...prev]
      // Remove existing rank for this option
      const existingIndex = newRanked.indexOf(optionId)
      if (existingIndex !== -1) {
        newRanked.splice(existingIndex, 1)
      }
      // Insert at new position
      newRanked.splice(rank - 1, 0, optionId)
      return newRanked
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      formData.append('pollId', pollId)
      
      if (votingType === 'single') {
        formData.append('optionId', selectedOptions[0])
      } else if (votingType === 'multiple') {
        selectedOptions.forEach(optionId => {
          formData.append('optionIds', optionId)
        })
      } else if (votingType === 'ranked') {
        rankedOptions.forEach((optionId, index) => {
          formData.append('rankedOptions', `${index + 1}:${optionId}`)
        })
      }

      const result = await castVoteAction(formData)
      
      if (result.ok) {
        setShowThankYou(true)
        // Refresh the page to show updated results
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        alert(result.error || 'Failed to submit vote')
      }
    } catch (error) {
      console.error('Voting error:', error)
      alert('An error occurred while submitting your vote')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (showThankYou) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="text-6xl">🎉</div>
            <h3 className="text-xl font-semibold text-green-600">Thank you for voting!</h3>
            <p className="text-gray-600">Your vote has been recorded. Results will update shortly.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (hasVoted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="text-4xl">✅</div>
            <h3 className="text-lg font-semibold">You've already voted!</h3>
            <p className="text-gray-600">Check out the results below.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isExpired) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="text-4xl">⏰</div>
            <h3 className="text-lg font-semibold text-red-600">This poll has expired</h3>
            <p className="text-gray-600">Voting is no longer available.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cast Your Vote</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {votingType === 'single' && (
            <RadioGroup value={selectedOptions[0]} onValueChange={handleSingleChoice}>
              {sortedOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.id} id={option.id} />
                  <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {votingType === 'multiple' && (
            <div className="space-y-3">
              {sortedOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={option.id}
                    checked={selectedOptions.includes(option.id)}
                    onCheckedChange={(checked) => handleMultipleChoice(option.id, checked as boolean)}
                  />
                  <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          )}

          {votingType === 'ranked' && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">
                Rank your preferences from 1 (most preferred) to {sortedOptions.length} (least preferred)
              </p>
              {sortedOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <Label className="w-32">{option.label}</Label>
                  <select
                    value={rankedOptions.indexOf(option.id) + 1 || ''}
                    onChange={(e) => handleRankedChoice(option.id, parseInt(e.target.value))}
                    className="px-3 py-1 border rounded-md"
                  >
                    <option value="">Select rank</option>
                    {sortedOptions.map((_, index) => (
                      <option key={index} value={index + 1}>
                        {index + 1}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || selectedOptions.length === 0}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Vote'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
