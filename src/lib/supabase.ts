import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getTotalTicketsCount(): Promise<number> {
try {
    console.log('Fetching tickets count from Supabase...');
    
    // Try count query first
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true });
    
    console.log('Count query response:', { count, error });
    
    if (error) {
      console.error('Error with count query:', error);
      return 0;
      }
      
    return count || 0;
  } catch (error) {
    console.error('Error fetching tickets count:', error);
    return 0;
  }
}
