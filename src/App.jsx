import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Auth from './Auth'
import HabitList from './HabitList'
import styles from './App.module.css'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <Auth />
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Habit Tracker 🚀</h1>
      <p>Привет, {user.email}!</p>
      <button onClick={handleLogout}>Выйти</button>
      <HabitList user={user} />
    </div>
  )
}

export default App