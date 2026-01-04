import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database.types';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  console.error("Error: Supabase URL is not set. Please update your .env file with REACT_APP_SUPABASE_URL.");
}

if (!supabaseAnonKey) {
  console.error("Error: Supabase anon key is not set. Please update your .env file with REACT_APP_SUPABASE_ANON_KEY.");
}

export const supabase = createClient<Database>(supabaseUrl!, supabaseAnonKey!);
