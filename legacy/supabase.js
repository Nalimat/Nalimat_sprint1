// Shared Supabase client for all NALIMAT pages.
// The publishable key is safe to ship in the browser; data access is enforced by Row Level Security.
(function () {
  const SUPABASE_URL = "https://dicyinqbegfqvufdwlnj.supabase.co";
  const SUPABASE_KEY = "sb_publishable_hAZ21BraAZ8DLvxPc39l0w_aoisW3iK";

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });

  const DASH = { admin: "admin.html", client: "client.html" };

  async function getProfile() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return null;
    const { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
    if (error) return null;
    return data;
  }

  // Use on dashboards: resolves with the profile, or redirects away.
  async function requireRole(role) {
    const profile = await getProfile();
    if (!profile) { location.replace(role === "client" ? "login.html#client" : "login.html"); return new Promise(() => {}); }
    if (profile.role !== role) { location.replace(DASH[profile.role]); return new Promise(() => {}); }
    return profile;
  }

  async function signOut(to = "login.html") {
    try { await sb.auth.signOut(); } catch {}
    location.href = to;
  }

  window.NALIMAT = { sb, DASH, getProfile, requireRole, signOut };
})();
