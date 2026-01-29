
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yxapaxvvvubzctzqkrue.supabase.co';
// Using anon key for client-side access, as is standard practice.
// RLS policies on Supabase should be used to secure data.
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl4YXBheHZ2dnViemN0enFrcnVlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTg4MjM4MjYsImV4cCI6MjAzNDM5OTgyNn0.k2T22352-TPAQ57v8I_2A3P6t9h2oQ_93m0o222E4zM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
