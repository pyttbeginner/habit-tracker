import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Heatmap from './Heatmap'

export default function HabitItem({ habit, user }) {
    if (!habit || !user) {
        return <div>Ошибка: данные привычки не загружены</div>;
    }   
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [streak, setStreak] = useState(0)
  const [showHeatmap, setShowHeatmap] = useState(false)

  // Функция проверки отметки
  const checkToday = async () => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('habit_id', habit.id)
      .eq('user_id', user.id)
      .eq('completed_date', today)
      .maybeSingle()
    
    setCompleted(!!data)
  }

  const fetchStreak = async () => {
  const { data } = await supabase
    .from('habit_logs')
    .select('completed_date')
    .eq('habit_id', habit.id)
    .eq('user_id', user.id)
    .order('completed_date', { ascending: false })

  if (!data || data.length === 0) {
    setStreak(0)
    return
  }

  // Считаем连续ку (сколько дней подряд идёт)
  let currentStreak = 1
  const today = new Date().toISOString().split('T')[0]
  const lastDate = data[0].completed_date

  // Если последняя отметка не сегодня и не вчера — streak = 0
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  if (lastDate !== today && lastDate !== yesterday) {
    setStreak(0)
    return
  }

  // Иначе считаем连续ку
  for (let i = 1; i < data.length; i++) {
    const prevDate = new Date(data[i-1].completed_date)
    const currDate = new Date(data[i].completed_date)
    const diffDays = Math.round((prevDate - currDate) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) {
      currentStreak++
    } else {
      break
    }
  }
  
  
  setStreak(currentStreak)
}


  // Проверяем при загрузке компонента
  useEffect(() => {
    checkToday()
    fetchStreak()
  }, [habit.id]) // ← добавили зависимость

  const toggleHabit = async () => {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    if (completed) {
      await supabase
        .from('habit_logs')
        .delete()
        .eq('habit_id', habit.id)
        .eq('user_id', user.id)
        .eq('completed_date', today)
    } else {
      await supabase
        .from('habit_logs')
        .insert([{
          habit_id: habit.id,
          user_id: user.id,
          completed_date: today
        }])
      
      setCompleted(!completed)
      await fetchStreak()
      setLoading(false)
    }
    
    setCompleted(!completed)
    setLoading(false)
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      marginBottom: '1rem',
      padding: '0.75rem',
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      border: completed ? '2px solid #28a745' : '1px solid #ddd'
    }}>
      {/* Верхняя строка с названием и кнопками */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ 
            textDecoration: completed ? 'line-through' : 'none',
            color: completed ? '#666' : '#000'
          }}>
            {habit.name}
          </span>

          <span style={{
            fontSize: '0.8rem',
            backgroundColor: '#e9ecef',
            padding: '0.2rem 0.5rem',
            borderRadius: '20px',
            marginLeft: '1rem'
          }}>
            🔥 {streak} {streak === 1 ? 'день' : streak < 5 ? 'дня' : 'дней'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={toggleHabit}
            disabled={loading}
            style={{
              padding: '0.4rem 0.8rem',
              backgroundColor: completed ? '#dc3545' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1
            }}
          >
            {loading ? '...' : (completed ? 'Отменить' : 'Сделал!')}
          </button>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            style={{
              padding: '0.4rem 0.8rem',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📊
          </button>
        </div>
      </div>

      {/* Тепловая карта (показывается только если showHeatmap = true) */}
      {showHeatmap && (
        <div style={{ marginTop: '1rem' }}>
          <Heatmap habit={habit} user={user} />
        </div>
      )}
    </div>
  )
}
