import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import HabitItem from './HabitItem'

export default function HabitList({ user }) {
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHabits()
  }, [])

  const fetchHabits = async () => {
    const { data } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at')
    
      console.log('Данные из БД:', data)  // ← ЭТО ВАЖНО
    setHabits(data || [])
    setLoading(false)

    setHabits(data || [])
    setLoading(false)
  }

  const addHabit = async () => {
    if (!newHabit.trim()) return
    const { data } = await supabase
      .from('habits')
      .insert([{ 
        name: newHabit, 
        user_id: user.id 
      }])
      .select()
    setHabits([...habits, data[0]])
    setNewHabit('')
  }

  if (loading) return <div>Загрузка...</div>

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2>Мои привычки</h2>
      
      <div style={{ marginBottom: '1rem' }}>
        <input
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          placeholder="Новая привычка"
          style={{
            padding: '0.5rem',
            marginRight: '0.5rem',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
        <button
          onClick={addHabit}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Добавить
        </button>
      </div>
      
      <div>
        {habits.map(habit => (
          <HabitItem 
            key={habit.id} 
            habit={habit} 
            user={user}
          />
        ))}
      </div>
    </div>
  )
}