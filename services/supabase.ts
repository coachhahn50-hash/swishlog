import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://rrxvekdqahqfwlifnhlm.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJyeHZla2RxYWhxZndsaWZuaGxtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0MzE0MzEsImV4cCI6MjA5ODAwNzQzMX0.WJ0FUIH72nPOo5U0TkfpCnBFjC25RD1NmYQ6rtkSUXk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);