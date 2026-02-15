import { createClient } from '@supabase/supabase-js'  // было .js, стало -js

const supabaseUrl = 'https://iaprsihkzxijgctxowpq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlhcHJzaWhrenhpamdjdHhvd3BxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwMDM2OTUsImV4cCI6MjA4NjU3OTY5NX0.wbYI0sOPnzClxPiCd7Pb7cMk03o_k-KRRmfdU35q1QM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

