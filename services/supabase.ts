import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fgcbblduubkeciaxpczu.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_IaSwyRDdIaw2pK8Wc1AYjA_9dVV7jta';

export const supabase = createClient(supabaseUrl, supabaseKey);