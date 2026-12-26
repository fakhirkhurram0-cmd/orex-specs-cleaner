
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.https://texxzdmniujtpzthstjo.supabase.co
const supabaseAnonKey = process.sb_publishable_v_-8iRKaKykSgDSavw4Ilw_WiFpSviP

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
