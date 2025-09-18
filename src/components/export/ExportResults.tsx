'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Download, FileText, Image } from 'lucide-react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

interface PollOption {
  id: string
  label: string
  position: number
  voteCount: number
}

interface ExportResultsProps {
  pollId: string
  pollQuestion: string
  options: PollOption[]
  totalVotes: number
  resultsElementId: string
}

export function ExportResults({ 
  pollId, 
  pollQuestion, 
  options, 
  totalVotes, 
  resultsElementId 
}: ExportResultsProps) {
  const [isExporting, setIsExporting] = useState(false)

  const exportToCSV = () => {
    const csvContent = [
      ['Poll Question', pollQuestion],
      ['Total Votes', totalVotes.toString()],
      [''],
      ['Option', 'Votes', 'Percentage'],
      ...options
        .sort((a, b) => a.position - b.position)
        .map(option => [
          option.label,
          option.voteCount.toString(),
          totalVotes > 0 ? `${Math.round((option.voteCount / totalVotes) * 100)}%` : '0%'
        ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `poll-${pollId}-results.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportToImage = async () => {
    setIsExporting(true)
    try {
      const element = document.getElementById(resultsElementId)
      if (!element) {
        throw new Error('Results element not found')
      }

      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true
      })

      const imgData = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `poll-${pollId}-results.png`
      link.href = imgData
      link.click()
    } catch (error) {
      console.error('Error exporting image:', error)
      alert('Failed to export image. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const exportToPDF = async () => {
    setIsExporting(true)
    try {
      const element = document.getElementById(resultsElementId)
      if (!element) {
        throw new Error('Results element not found')
      }

      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`poll-${pollId}-results.pdf`)
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Export Results
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button
            variant="outline"
            onClick={exportToCSV}
            disabled={isExporting}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            CSV
          </Button>
          
          <Button
            variant="outline"
            onClick={exportToImage}
            disabled={isExporting}
            className="flex items-center gap-2"
          >
            <Image className="h-4 w-4" />
            {isExporting ? 'Exporting...' : 'PNG'}
          </Button>
          
          <Button
            variant="outline"
            onClick={exportToPDF}
            disabled={isExporting}
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            {isExporting ? 'Exporting...' : 'PDF'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
