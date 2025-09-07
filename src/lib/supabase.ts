import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth functions
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signUpWithEmail(email: string, password: string, tenantId: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        tenant_id: tenantId,
      },
    },
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user ?? null);
  });
}

// Get current user's tenant ID
export async function getCurrentUserTenantId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.user_metadata?.tenant_id || null;
}

// Tenant-filtered data functions
export async function getTotalTicketsCount(): Promise<number> {
  try {
    console.log('Fetching tickets count from Supabase...');
    
    const tenantId = await getCurrentUserTenantId();
    if (!tenantId) {
      console.log('No tenant ID found for user');
      return 0;
    }
    
    // Filter tickets by tenant_id
    const { count, error } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId);
    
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

// Get open alerts by severity
export async function getOpenAlertsBySeverity(): Promise<Array<{ type: string; value: number }>> {
  try {
    console.log('Fetching open alerts by severity from Supabase...');
    
    const tenantId = await getCurrentUserTenantId();
    if (!tenantId) {
      console.log('No tenant ID found for user');
      return [];
    }
    
    // Filter open tickets by tenant_id and group by severity
    const { data, error } = await supabase
      .from('tickets')
      .select('severity')
      .eq('tenant_id', tenantId)
      .eq('status', 'open');
    
    console.log('Open alerts query response:', { data, error });
    
    if (error) {
      console.error('Error with open alerts query:', error);
      return [];
    }
    
    if (!data || data.length === 0) {
      return [];
    }
    
    // Group by severity and count
    const severityCounts = data.reduce((acc: Record<string, number>, ticket) => {
      const severity = ticket.severity || 'Unknown';
      acc[severity] = (acc[severity] || 0) + 1;
      return acc;
    }, {});
    
    // Convert to chart format
    const result = Object.entries(severityCounts).map(([severity, count]) => ({
      type: severity.charAt(0).toUpperCase() + severity.slice(1),
      value: count
    }));
    
    console.log('Processed alerts by severity:', result);
    return result;
  } catch (error) {
    console.error('Error fetching open alerts by severity:', error);
    return [];
  }
}
