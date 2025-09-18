'use client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface PollOption {
  id: string
  label: string
  position: number
  voteCount: number
}

interface PollChartProps {
  options: PollOption[]
  totalVotes: number
  chartType?: 'bar' | 'pie'
}

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

export function PollChart({ options, totalVotes, chartType = 'bar' }: PollChartProps) {
  const chartData = options
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((option, index) => ({
      name: option.label,
      votes: option.voteCount,
      percentage: totalVotes > 0 ? Math.round((option.voteCount / totalVotes) * 100) : 0,
      fill: COLORS[index % COLORS.length]
    }))

  if (chartType === 'pie') {
    return (
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name}: ${percentage}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="votes"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => [`${value} votes`, 'Votes']} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={100}
            fontSize={12}
          />
          <YAxis />
          <Tooltip 
            formatter={(value: number, name: string, props: any) => [
              `${value} votes (${props.payload.percentage}%)`,
              'Votes'
            ]}
          />
          <Bar dataKey="votes" fill="#3B82F6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
