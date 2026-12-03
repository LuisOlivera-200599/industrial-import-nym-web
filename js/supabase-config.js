const SUPABASE_URL = "https://qymisnrhdqtcjkvvtzyh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NrBnZPARHzQDoCf54hzYBA_KEzmVIuz";

window.NYM_SUPABASE_URL = SUPABASE_URL;
window.NYM_SUPABASE_PUBLISHABLE_KEY = SUPABASE_PUBLISHABLE_KEY;
window.nymSupabase = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { db: { schema: /\/admin(?:[-.]|$)/.test(location.pathname) ? "nin" : "public" } });
