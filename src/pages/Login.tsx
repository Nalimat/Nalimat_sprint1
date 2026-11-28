import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { clsx } from "clsx";
import { ArrowLeft, Check, ChevronDown, Cloud, FileCheck2, Loader2, Mail, Receipt, Rocket, ShieldCheck, ThumbsUp, UserRound } from "lucide-react";
import { supabase, SUPABASE_KEY, SUPABASE_URL } from "../lib/supabase";
import { useAuth } from "../auth/AuthProvider";
import { HOME_FOR } from "../auth/RequireRole";
import type { Role } from "../lib/types";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Field";
import { Logo } from "../components/ui/Misc";
import { useToast } from "../components/ui/Toast";

type Step = "email" | "password" | "signup" | "forgot" | "reset";
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailErr = (v: string) => (!v ? "Enter an email address" : !emailRe.test(v) ? "Enter a valid email address" : "");

function authMsg(e: unknown) {
  const m = e instanceof Error ? e.message : String(e ?? "");
  if (/invalid login credentials/i.test(m)) return "Wrong email or password. Try again or reset your password.";
  if (/email not confirmed/i.test(m)) return "Please confirm your email first. Check your inbox for the link.";
  if (/rate limit|too many|security purposes/i.test(m)) return "Too many attempts. Please wait a minute and try again.";
  if (/already registered|already exists/i.test(m)) return "An account with this email already exists.";
  if (/password/i.test(m) && /(least|short|weak)/i.test(m)) return "Password is too weak. Use 8+ characters with letters and numbers.";
  if (/fetch|network/i.test(m)) return "Can't reach the server. Check your internet connection.";
  return m || "Something went wrong. Please try again.";
}

export default function Login() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const { session, profile, loading, recovering, signOut } = useAuth();

  const [role, setRole] = useState<Role>(params.get("as") === "client" ? "client" : "admin");
  const [step, setStep] = useState<Step>(params.get("mode") === "signup" ? "signup" : "email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [f, setF] = useState({ email: "", password: "", name: "", suEmail: "", suPw: "", suCf: "", fpEmail: "", rsPw: "", rsCf: "" });
  const [showPw, setShowPw] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF((s) => ({ ...s, [k]: e.target.value })); setErr((x) => ({ ...x, [k]: "" })); };
  const go = (s: Step) => { setErr({}); setStep(s); };

  useEffect(() => { if (recovering) setStep("reset"); }, [recovering]);
  useEffect(() => { document.title = { email: "Sign in", password: "Sign in", signup: "Create account", forgot: "Account recovery", reset: "New password" }[step] + " – NALIMAT"; }, [step]);
  // Already signed in → go to the right dashboard.
  useEffect(() => {
    if (!loading && session && profile && !recovering && step !== "reset" && !busy) nav(HOME_FOR[profile.role], { replace: true });
  }, [loading, session, profile, recovering, step, busy, nav]);

  const submitEmail = (e: FormEvent) => {
    e.preventDefault();
    const m = emailErr(f.email.trim());
    if (m) return setErr({ email: m });
    go("password");
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.password) return setErr({ password: "Enter a password" });
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
      if (error) throw error;
      const { data: p, error: pe } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      if (pe || !p) throw new Error("Your account profile is missing. Please contact NALIMAT support.");
      if (p.role !== role) {
        await signOut();
        setBusy(false);
        return setErr({ password: p.role === "admin" ? "This is an admin account. Go back and choose Admin." : "This is a client account. Go back and choose Client." });
      }
      toast("Login successful", p.role === "admin" ? "Opening the admin console…" : "Opening your client dashboard…");
      nav(HOME_FOR[p.role as Role], { replace: true });
    } catch (x) {
      setBusy(false);
      setErr({ password: authMsg(x) });
    }
  };

  const submitSignup = async (e: FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.name.trim()) n.name = "Enter your name";
    const em = emailErr(f.suEmail.trim()); if (em) n.suEmail = em;
    if (f.suPw.length < 8) n.suPw = "Use 8 characters or more";
    if (!f.suCf || f.suCf !== f.suPw) n.suCf = "Passwords don't match";
    if (Object.keys(n).length) return setErr(n);
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: f.suEmail.trim(), password: f.suPw,
        options: { data: { full_name: f.name.trim() }, emailRedirectTo: `${window.location.origin}/login?as=client` },
      });
      if (error) throw error;
      setBusy(false);
      if (data.session) { toast("Account created", "Welcome to NALIMAT."); nav("/portal", { replace: true }); return; }
      setRole("client");
      setF((s) => ({ ...s, email: s.suEmail, name: "", suEmail: "", suPw: "", suCf: "" }));
      toast("Confirm your email", `We sent a link to ${f.suEmail.trim()}. Click it, then sign in.`, "info");
      go("email");
    } catch (x) {
      setBusy(false);
      setErr({ suEmail: authMsg(x) });
    }
  };

  const submitForgot = async (e: FormEvent) => {
    e.preventDefault();
    const m = emailErr(f.fpEmail.trim());
    if (m) return setErr({ fpEmail: m });
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(f.fpEmail.trim(), { redirectTo: `${window.location.origin}/login` });
      if (error) throw error;
      toast("Check your inbox", "If this email is registered, a reset link is on its way.", "info");
      setF((s) => ({ ...s, fpEmail: "" }));
      go("email");
    } catch (x) {
      setErr({ fpEmail: authMsg(x) });
    } finally { setBusy(false); }
  };

  const submitReset = async (e: FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (f.rsPw.length < 8) n.rsPw = "Use 8 characters or more";
    if (!f.rsCf || f.rsCf !== f.rsPw) n.rsCf = "Passwords don't match";
    if (Object.keys(n).length) return setErr(n);
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: f.rsPw });
      if (error) throw error;
      await signOut();
      window.history.replaceState(null, "", "/login");
      toast("Password updated", "Sign in with your new password.");
      setF((s) => ({ ...s, rsPw: "", rsCf: "" }));
      go("email");
    } catch (x) {
      setErr({ rsPw: authMsg(x) });
    } finally { setBusy(false); }
  };

  // ---------- Google / Apple sign-in ----------
  const [oauthBusy, setOauthBusy] = useState<"" | "google" | "apple">("");
  const [oauthErr, setOauthErr] = useState("");
  useEffect(() => {
    // Errors from the provider come back on the redirect URL.
    const q = new URLSearchParams(window.location.search + "&" + window.location.hash.slice(1));
    const d = q.get("error_description");
    if (d) { setOauthErr(d.replace(/\+/g, " ")); window.history.replaceState(null, "", "/login"); }
  }, []);
  const oauth = async (p: "google" | "apple") => {
    const label = p === "google" ? "Google" : "Apple";
    setOauthErr(""); setOauthBusy(p);
    try {
      let enabled = true;
      try {
        const s = await (await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })).json();
        enabled = !!s?.external?.[p];
      } catch { /* settings check is best-effort */ }
      if (!enabled) throw new Error(`${label} sign-in isn't switched on yet. Use your email for now.`);
      const { error } = await supabase.auth.signInWithOAuth({ provider: p, options: { redirectTo: `${window.location.origin}/login` } });
      if (error) throw error;
      // Browser now leaves for the provider's page.
    } catch (x) {
      setOauthBusy("");
      setOauthErr(authMsg(x));
    }
  };
  const Social = (
    <div className="grid gap-2.5">
      <button type="button" onClick={() => oauth("google")} disabled={!!oauthBusy}
        className="flex h-11 items-center justify-center gap-2.5 rounded-lg border border-rule bg-white text-[14.5px] font-semibold text-ink transition hover:bg-mist disabled:opacity-60">
        {oauthBusy === "google" ? <Loader2 className="size-[18px] animate-spin" /> : <GoogleIcon />}Continue with Google
      </button>
      <button type="button" onClick={() => oauth("apple")} disabled={!!oauthBusy}
        className="flex h-11 items-center justify-center gap-2.5 rounded-lg bg-black text-[14.5px] font-semibold text-white transition hover:bg-[#222] disabled:opacity-60">
        {oauthBusy === "apple" ? <Loader2 className="size-[18px] animate-spin" /> : <AppleIcon />}Continue with Apple
      </button>
      {oauthErr && <p role="alert" className="text-center text-[13px] text-coral-800">{oauthErr}</p>}
    </div>
  );
  const OrEmail = (
    <div className="my-5 flex items-center gap-3 text-[13px] text-ink-3">
      <span className="h-px flex-1 bg-rule" />or use your email<span className="h-px flex-1 bg-rule" />
    </div>
  );

  const RoleSwitch = (
    <div role="radiogroup" aria-label="Sign in as" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-mist-2 p-1">
      {(["admin", "client"] as const).map((r) => (
        <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => { setRole(r); setErr({}); }}
          className={clsx("flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition",
            role === r ? "bg-white text-brand shadow-[0_1px_2px_rgba(0,0,0,.12),0_0_0_1px_rgba(0,0,0,.04)]" : "text-ink-2 hover:text-ink")}>
          {r === "admin" ? <ShieldCheck className="size-4" /> : <UserRound className="size-4" />}
          {r === "admin" ? "Admin" : "Client"}
        </button>
      ))}
    </div>
  );

  const Head = ({ title, sub }: { title: string; sub: React.ReactNode }) => (
    <div className="mb-6 text-center">
      <h1 className="text-[26px] font-bold tracking-[-.02em] text-ink">{title}</h1>
      <p className="mx-auto mt-2 max-w-[34ch] text-[15px] leading-6 text-ink-2">{sub}</p>
    </div>
  );
  const Submit = ({ children }: { children: React.ReactNode }) => (
    <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">{children}</Button>
  );
  const Foot = ({ q, a, onClick }: { q: string; a: string; onClick: () => void }) => (
    <p className="mt-6 text-center text-sm text-ink-2">
      {q}{" "}<button type="button" onClick={onClick} className="font-semibold text-teal-700 hover:underline">{a}</button>
    </p>
  );
  const LinkBtn = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick} className="text-sm font-semibold text-teal-700 hover:underline">{children}</button>
  );

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Showcase scene={step === "signup" ? "signup" : "signin"} role={step === "signup" ? "client" : role} />

      <div className="flex min-h-dvh flex-col">
        <main className="flex flex-1 items-start justify-center px-4 pt-10 sm:items-center sm:pt-12">
          <div className={clsx("w-full max-w-[400px]", busy && "[&_form]:opacity-90")}>
            <Link to="/" className="mx-auto mb-7 flex w-fit" aria-label="NALIMAT home"><Logo /></Link>

            <div className="sm:rounded-2xl sm:bg-white sm:p-8 sm:shadow-[0_24px_60px_-28px_rgba(15,42,51,.22)] sm:ring-1 sm:ring-rule/80">
              {step === "email" && (
                <form onSubmit={submitEmail} noValidate className="animate-in">
                  <Head title="Sign in" sub={role === "admin" ? "Open the NALIMAT admin console." : "Track your projects, invoices and requests."} />
                  {RoleSwitch}
                  {Social}
                  {OrEmail}
                  <Input label="Email address" type="email" autoComplete="username" autoFocus value={f.email} onChange={set("email")} error={err.email} />
                  <div className="mt-3 flex justify-end"><LinkBtn onClick={() => go("forgot")}>Forgot password?</LinkBtn></div>
                  <Submit>Continue</Submit>
                  {role === "client"
                    ? <Foot q="Don't have an account?" a="Create one" onClick={() => go("signup")} />
                    : <p className="mt-6 text-center text-[13px] text-ink-3">Admin accounts are set up by NALIMAT.</p>}
                </form>
              )}

              {step === "password" && (
                <form onSubmit={submitPassword} noValidate className="animate-in">
                  <Head title={role === "admin" ? "Welcome back, admin" : "Welcome back"} sub="Enter your password to continue." />
                  <button type="button" onClick={() => go("email")} className="mx-auto mb-5 flex h-9 w-fit max-w-full items-center gap-2 rounded-full border border-rule py-0 pl-1 pr-3 text-sm font-medium hover:bg-mist" title="Use a different account">
                    <span className="grid size-7 place-items-center rounded-full bg-brand text-xs font-bold uppercase text-white">{f.email[0]}</span>
                    <span className="truncate">{f.email}</span><ChevronDown className="size-4 shrink-0 text-ink-3" />
                  </button>
                  <Input label="Password" type={showPw ? "text" : "password"} autoComplete="current-password" autoFocus value={f.password} onChange={set("password")} error={err.password} />
                  <div className="mt-3 flex items-center justify-between">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                      <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} className="size-4 accent-brand" /> Show password
                    </label>
                    <LinkBtn onClick={() => go("forgot")}>Forgot password?</LinkBtn>
                  </div>
                  <Submit>Sign in</Submit>
                </form>
              )}

              {step === "signup" && (
                <form onSubmit={submitSignup} noValidate className="animate-in">
                  <Head title="Create your account" sub="Follow your project, invoices and requests in one place." />
                  {Social}
                  {OrEmail}
                  <div className="grid gap-4">
                    <Input label="Full name" autoComplete="name" autoFocus value={f.name} onChange={set("name")} error={err.name} />
                    <Input label="Email address" type="email" autoComplete="email" value={f.suEmail} onChange={set("suEmail")} error={err.suEmail} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input label="Password" type="password" autoComplete="new-password" value={f.suPw} onChange={set("suPw")} error={err.suPw} />
                      <Input label="Confirm" type="password" autoComplete="new-password" value={f.suCf} onChange={set("suCf")} error={err.suCf} />
                    </div>
                  </div>
                  <p className="mt-3 text-[13px] text-ink-3">Use 8 or more characters with letters and numbers.</p>
                  <Submit>Create account</Submit>
                  <Foot q="Already have an account?" a="Sign in" onClick={() => { setRole("client"); go("email"); }} />
                </form>
              )}

              {step === "forgot" && (
                <form onSubmit={submitForgot} noValidate className="animate-in">
                  <Head title="Reset your password" sub="Enter your account email and we'll send you a reset link." />
                  <Input label="Email address" type="email" autoComplete="email" autoFocus value={f.fpEmail} onChange={set("fpEmail")} error={err.fpEmail} />
                  <Submit>Send reset link</Submit>
                  <Foot q="Remembered it?" a="Back to sign in" onClick={() => go("email")} />
                </form>
              )}

              {step === "reset" && (
                <form onSubmit={submitReset} noValidate className="animate-in">
                  <Head title="Set a new password" sub="Choose a new password for your NALIMAT account." />
                  <div className="grid gap-4">
                    <Input label="New password" type="password" autoComplete="new-password" autoFocus value={f.rsPw} onChange={set("rsPw")} error={err.rsPw} />
                    <Input label="Confirm new password" type="password" autoComplete="new-password" value={f.rsCf} onChange={set("rsCf")} error={err.rsCf} />
                  </div>
                  <Submit>Save password</Submit>
                </form>
              )}
            </div>
          </div>
        </main>

        <footer className="mx-auto flex w-full max-w-[400px] items-center justify-between gap-3 px-6 pb-6 pt-6 text-xs text-ink-3 sm:px-0">
          <Link to="/" className="flex items-center gap-1 rounded px-1 py-1.5 hover:text-ink"><ArrowLeft className="size-3.5" />Back to nalimat.com</Link>
          <a href="mailto:info@nalimat.com" className="rounded px-2 py-1.5 hover:bg-black/5 hover:text-ink">Need help?</a>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Left showcase: a laptop for sign-in, a desktop monitor for sign-up. */
/* Switching modes slides one device out and the other in.            */
/* ------------------------------------------------------------------ */

function MiniScreen({ role }: { role: Role }) {
  return (
    <div className="flex h-full bg-white text-[6px] text-ink">
      <div className="w-[18%] bg-mist p-1.5">
        <div className="mb-2 size-3 rounded-[3px] bg-brand" />
        {[1, 2, 3, 4, 5].map((i) => <div key={i} className={clsx("mb-1 h-1.5 rounded-sm", i === 1 ? "bg-teal/60" : "bg-rule")} />)}
      </div>
      <div className="flex-1 p-2">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[8px] font-bold">{role === "admin" ? "Overview" : "Your project"}</p>
          <div className="h-2.5 w-8 rounded-sm bg-teal" />
        </div>
        {role === "admin" ? (
          <>
            <div className="mb-2 grid grid-cols-3 gap-1">
              {[["Clients", "12"], ["Projects", "8"], ["Due", "₹1.4L"]].map(([l, v]) => (
                <div key={l} className="rounded-sm border border-rule p-1"><p className="text-ink-3">{l}</p><p className="text-[8px] font-bold">{v}</p></div>
              ))}
            </div>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-1 border-b border-rule py-[3px]">
                <div className="h-1 w-1/3 rounded-sm bg-ink/70" /><div className="h-1 w-1/4 rounded-sm bg-rule" />
                <span className={clsx("ml-auto h-1.5 w-5 rounded-sm", i % 2 ? "bg-mustard/70" : "bg-teal/60")} />
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="mb-2 rounded-sm border border-rule p-1.5">
              <p className="font-semibold">Shop website</p>
              <div className="mt-1 grid grid-cols-5 gap-[2px]">
                {[0, 1, 2, 3, 4].map((i) => <div key={i} className={clsx("h-[3px] rounded-full", i < 2 ? "bg-teal" : i === 2 ? "bg-mustard" : "bg-rule")} />)}
              </div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-1 border-b border-rule py-[3px]">
                <div className="size-1.5 rounded-full bg-teal/70" /><div className="h-1 w-1/2 rounded-sm bg-ink/60" />
                <div className="ml-auto h-1 w-4 rounded-sm bg-rule" />
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function Chip({ className, children, delay = 0 }: { className: string; children: React.ReactNode; delay?: number }) {
  return (
    <div className={clsx("absolute", className)}>
      <div className="animate-float" style={{ animationDelay: `${delay}ms` }}>{children}</div>
    </div>
  );
}

function Showcase({ scene, role }: { scene: "signin" | "signup"; role: Role }) {
  const signin = scene === "signin";
  const card = "rounded-xl bg-white shadow-[0_14px_30px_-12px_rgba(15,42,51,.25)] ring-1 ring-rule/70";
  return (
    <aside aria-hidden className="relative hidden overflow-hidden bg-[#F2F6F7] lg:block">
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 48%, #fff 0%, transparent 70%)" }} />

      {/* ---------- Sign-in scene: laptop ---------- */}
      <div className={clsx("absolute inset-0 grid place-items-center transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]",
        signin ? "translate-y-0 opacity-100" : "translate-y-[55%] opacity-0")}>
        <div className="relative">
          {/* laptop */}
          <div className="relative w-[440px]">
            <div className="mx-auto w-[372px] rounded-t-[14px] bg-[#1E272C] p-[9px] pb-3 shadow-[0_30px_60px_-30px_rgba(15,42,51,.45)]">
              <div className="aspect-[16/10] overflow-hidden rounded-[3px]"><MiniScreen role={role} /></div>
            </div>
            <div className="relative h-[13px] rounded-b-[12px] bg-gradient-to-b from-[#E4E8EA] to-[#B6BEC2] shadow-[0_18px_30px_-12px_rgba(15,42,51,.35)]">
              <div className="mx-auto h-[5px] w-20 rounded-b-md bg-[#A9B2B7]" />
            </div>
          </div>

          <Chip className="-left-28 -top-14" delay={0}>
            <div className={clsx(card, "w-40 p-3")}>
              <div className="mb-2 grid size-7 place-items-center rounded-lg bg-teal-50"><FileCheck2 className="size-4 text-teal-700" /></div>
              <p className="text-[11px] font-bold text-ink">Design approved</p>
              <div className="mt-1.5 h-1 w-24 rounded bg-rule" /><div className="mt-1 h-1 w-16 rounded bg-rule" />
              <div className="mt-2.5 h-4 w-14 rounded bg-brand" />
            </div>
          </Chip>
          <Chip className="-left-36 top-28" delay={900}>
            <div className={clsx(card, "flex items-center gap-2 px-3 py-2")}>
              <span className="size-2 rounded-full bg-mustard" /><span className="text-[11px] font-semibold text-ink">Website redesign</span>
            </div>
          </Chip>
          <Chip className="-bottom-24 -left-16" delay={400}>
            <div className="grid size-20 place-items-center rounded-full bg-white shadow-[0_14px_30px_-12px_rgba(15,42,51,.3)] ring-1 ring-rule/70">
              <div className="grid size-14 place-items-center rounded-full" style={{ background: "conic-gradient(#2A9D8F 0 72%, #E8EEF0 72% 100%)" }}>
                <div className="grid size-10 place-items-center rounded-full bg-white"><Check className="size-5 text-teal-700" strokeWidth={3} /></div>
              </div>
            </div>
          </Chip>
          <Chip className="-bottom-20 -right-14" delay={1300}>
            <div className={clsx(card, "flex items-center gap-3 px-3.5 py-2.5")}>
              <div className="grid size-8 place-items-center rounded-lg bg-mustard-50"><Receipt className="size-4 text-mustard-800" /></div>
              <div><p className="text-[11px] font-bold text-ink">INV-2026-014</p><p className="text-[10.5px] text-ink-3">₹48,000 paid</p></div>
            </div>
          </Chip>
          <Chip className="-right-16 top-6" delay={700}>
            <div className="grid size-11 place-items-center rounded-full bg-white text-teal-700 shadow-[0_10px_24px_-10px_rgba(15,42,51,.3)] ring-1 ring-rule/70"><Cloud className="size-5" /></div>
          </Chip>
          <Chip className="-top-20 right-24" delay={1600}>
            <Rocket className="size-5 text-coral" />
          </Chip>
          <Chip className="-left-24 bottom-0" delay={1100}>
            <div className="grid size-9 place-items-center rounded-lg bg-white text-brand shadow-[0_10px_24px_-10px_rgba(15,42,51,.3)] ring-1 ring-rule/70"><ThumbsUp className="size-4" /></div>
          </Chip>
        </div>
      </div>

      {/* ---------- Sign-up scene: desktop monitor ---------- */}
      <div className={clsx("absolute inset-0 grid place-items-center transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]",
        signin ? "translate-y-[-30%] opacity-0" : "translate-y-0 opacity-100 delay-150")}>
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-[400px] rounded-[14px] bg-[#1E272C] p-2.5 pb-5 shadow-[0_30px_60px_-30px_rgba(15,42,51,.45)]">
              <div className="aspect-[16/10] overflow-hidden rounded-[4px]"><MiniScreen role="client" /></div>
            </div>
            <div className="mx-auto h-12 w-16 bg-gradient-to-b from-[#C9D0D3] to-[#E4E8EA]" style={{ clipPath: "polygon(18% 0,82% 0,100% 100%,0 100%)" }} />
            <div className="mx-auto h-2 w-40 rounded-full bg-[#C9D0D3]" />

            <Chip className="-left-10 -top-6" delay={0}>
              <div className="grid size-12 place-items-center rounded-full bg-white shadow-[0_10px_24px_-10px_rgba(15,42,51,.3)] ring-1 ring-rule/70">
                <div className="grid size-8 place-items-center rounded-full" style={{ background: "conic-gradient(#2A9D8F 0 60%, #E8EEF0 60% 100%)" }}>
                  <div className="grid size-5 place-items-center rounded-full bg-white"><Check className="size-3 text-teal-700" strokeWidth={3.5} /></div>
                </div>
              </div>
            </Chip>
            <Chip className="-right-24 top-16" delay={800}>
              <div className={clsx(card, "w-36 p-2.5")}>
                <p className="text-[11px] font-bold text-ink">New request</p>
                <p className="mt-0.5 text-[10.5px] text-ink-3">Add a booking page</p>
                <div className="mt-2 h-1 w-20 rounded bg-rule" />
              </div>
            </Chip>
            <Chip className="-left-20 top-36" delay={400}>
              <div className="grid size-9 place-items-center rounded-lg bg-white text-coral shadow-[0_10px_24px_-10px_rgba(15,42,51,.3)] ring-1 ring-rule/70"><Mail className="size-4" /></div>
            </Chip>
          </div>
          <h2 className="mt-10 text-[22px] font-bold tracking-[-.01em] text-ink">Track, approve and pay</h2>
          <p className="mt-2 max-w-[44ch] text-center text-[15px] leading-6 text-ink-2">See your project move through every stage, approve designs, pay invoices and raise requests from one account.</p>
        </div>
      </div>
    </aside>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.83-.81-3-.79-1.55.02-2.97.9-3.77 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.66zM14.1 5.83c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28z" />
    </svg>
  );
}
