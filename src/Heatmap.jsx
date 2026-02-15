import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

export default function Heatmap({ habit, user }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLogs()
  }, [habit])

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('habit_logs')
      .select('completed_date')
      .eq('habit_id', habit.id)
      .eq('user_id', user.id)
      .order('completed_date', { ascending: false })
      .limit(30)
    
    setLogs(data?.map(log => log.completed_date) || [])
    setLoading(false)
  }

  const getLast30Days = () => {
    const days = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      days.push(date.toISOString().split('T')[0])
    }
    return days
  }

  if (loading) return <div>Загрузка...</div>

  return (
    <div>
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        {getLast30Days().map(date => {
          const isCompleted = logs.includes(date)
          return (
            <div
              key={date}
              style={{
                width: '20px',
                height: '20px',
                backgroundColor: isCompleted ? '#28a745' : '#e9ecef',
                borderRadius: '4px'
              }}
              title={`${date}: ${isCompleted ? '✅' : '❌'}`}
            />
          )
        })}
      </div>
    </div>
  )
}