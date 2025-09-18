'use client'
import { format, isAfter, isBefore } from 'date-fns'
import { Calendar, User, Clock, Lock, Globe } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface PollMetadataProps {
  creator?: {
    username?: string
    email?: string
  }
  createdAt: string
  expiresAt?: string | null
  isPublic: boolean
  totalVotes: number
}

export function PollMetadata({ creator, createdAt, expiresAt, isPublic, totalVotes }: PollMetadataProps) {
  const isExpired = expiresAt ? isBefore(new Date(expiresAt), new Date()) : false
  const isActive = !expiresAt || isAfter(new Date(expiresAt), new Date())

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            {creator && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">Created by:</span>
                <span className="font-medium">
                  {creator.username || creator.email?.split('@')[0] || 'Anonymous'}
                </span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">Created:</span>
              <span className="font-medium">
                {format(new Date(createdAt), 'MMM dd, yyyy')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isPublic ? (
                <>
                  <Globe className="h-4 w-4 text-green-500" />
                  <span className="text-green-600 font-medium">Public Poll</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-orange-500" />
                  <span className="text-orange-600 font-medium">Private Poll</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {expiresAt && (
              <div className="flex items-center gap-2">
                <Clock className={`h-4 w-4 ${isExpired ? 'text-red-500' : 'text-gray-500'}`} />
                <span className="text-gray-600">Expires:</span>
                <span className={`font-medium ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                  {format(new Date(expiresAt), 'MMM dd, yyyy HH:mm')}
                </span>
                {isExpired && (
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">
                    Expired
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-gray-600">Total votes:</span>
              <span className="font-medium text-lg">{totalVotes}</span>
            </div>

            {isActive && !isExpired && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-600 font-medium text-sm">Active</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
