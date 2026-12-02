import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const supabaseUrl = "https://vmdsshwyksczhsrwgxyn.supabase.co";
const supabaseKey = "sb_publishable_xPERDm8dkKAqOKQIJqxzQw_tnmvrMCG";

export const supabase = createClient(supabaseUrl, supabaseKey);