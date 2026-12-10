// AquaPure Supabase configuration
// Uses the browser-safe Supabase publishable key. Never put a secret/service_role key here.
(function(){
  const SUPABASE_URL = "https://gqkuhiucpzwrbulmcqiz.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_bVikdx6UJWDhToKIEdXdTQ_coubBiot";
  if (window.supabase && SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.startsWith("sb_publishable_")) {
    window.aquaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    window.aquaSupabase = null;
    console.warn("AquaPure: Supabase config is missing or invalid.");
  }
})();