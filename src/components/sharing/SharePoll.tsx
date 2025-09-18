'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { QrCode } from '@/components/QrCode'
import { 
  Share2, 
  Twitter, 
  MessageCircle, 
  Copy, 
  Check, 
  Code,
  Download
} from 'lucide-react'

interface SharePollProps {
  pollId: string
  pollSlug: string
  pollQuestion: string
}

export function SharePoll({ pollId, pollSlug, pollQuestion }: SharePollProps) {
  const [copied, setCopied] = useState(false)
  const [showEmbed, setShowEmbed] = useState(false)
  
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const pollUrl = `${baseUrl}/p/${pollSlug}`
  const embedCode = `<iframe src="${baseUrl}/embed/${pollId}" width="400" height="300" frameborder="0"></iframe>`

  const shareText = `Check out this poll: "${pollQuestion}"`
  
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pollUrl)}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pollUrl}`)}`

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const downloadQR = () => {
    const canvas = document.querySelector('canvas')
    if (canvas) {
      const link = document.createElement('a')
      link.download = `poll-${pollSlug}-qr.png`
      link.href = canvas.toDataURL()
      link.click()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="h-5 w-5" />
          Share This Poll
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Direct Link */}
        <div className="space-y-2">
          <Label>Direct Link</Label>
          <div className="flex gap-2">
            <Input value={pollUrl} readOnly className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(pollUrl)}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Social Media Buttons */}
        <div className="space-y-2">
          <Label>Share on Social Media</Label>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex-1"
            >
              <a href={twitterUrl} target="_blank" rel="noopener noreferrer">
                <Twitter className="h-4 w-4 mr-2" />
                Twitter
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex-1"
            >
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-2" />
                WhatsApp
              </a>
            </Button>
          </div>
        </div>

        {/* QR Code */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>QR Code</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadQR}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
          <div className="flex justify-center">
            <QrCode value={pollUrl} size={120} />
          </div>
        </div>

        {/* Embed Code */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Embed Code</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEmbed(!showEmbed)}
            >
              <Code className="h-4 w-4 mr-2" />
              {showEmbed ? 'Hide' : 'Show'}
            </Button>
          </div>
          {showEmbed && (
            <div className="space-y-2">
              <Input value={embedCode} readOnly className="text-xs" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(embedCode)}
                className="w-full"
              >
                {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                Copy Embed Code
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
