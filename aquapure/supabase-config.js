// AquaPure Supabase configuration
// 1. Create a project at https://supabase.com/
// 2. Copy Project URL and anon/public key from Project Settings > API.
// 3. Paste them below. Never put a service_role key in frontend code.
(function(){
  const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
  const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";
  if (window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_")) {
    window.aquaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    window.aquaSupabase = null;
    console.warn("AquaPure: Supabase config is missing. Add Project URL and anon key in supabase-config.js.");
  }
})();