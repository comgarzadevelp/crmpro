import { createClient } from '@supabase/supabase-js';

// Obtenemos las credenciales desde las variables de entorno de Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('🚨 [SECOPS ALERTA] Faltan variables de entorno de Supabase en el Frontend. Verifica el archivo .env');
}

// Inicializamos el cliente público (Restringido por RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
