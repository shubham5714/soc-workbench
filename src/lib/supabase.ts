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
      
      // Fallback: fetch all records and count them
      console.log('Trying fallback method...');
      const { data: allTickets, error: fallbackError } = await supabase
        .from('tickets')
        .select('id');
      
      console.log('Fallback query response:', { allTickets, fallbackError });
      
      if (fallbackError) {
        console.error('Fallback query also failed:', fallbackError);
        return 0;
      }
      
      return allTickets?.length || 0;
    }
    
    console.log('Final count:', count || 0);
    return count || 0;
  } catch (error) {
    console.error('Error fetching tickets count:', error);
    return 0;
  }
}
