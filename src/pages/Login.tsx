import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { clsx } from "clsx";
import { ArrowLeft, ChevronDown, ShieldCheck, UserRound } from "lucide-react";
import { supabase } from "../lib/supabase";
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

  const RoleSwitch = (
    <div role="radiogroup" aria-label="Sign in as" className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#F1EEE8] p-1">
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

  const Actions = ({ left, submit }: { left?: React.ReactNode; submit: string }) => (
    <div className="mt-auto flex items-center justify-between gap-3 pt-8">
      {left ?? <span />}
      <Button type="submit" loading={busy} className="min-w-28">{submit}</Button>
    </div>
  );
  const TextBtn = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick} className="-ml-3 h-10 rounded-lg px-3 text-sm font-semibold text-[#1F5F72] hover:bg-brand-50">{children}</button>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {/* quiet background dots */}
      <div aria-hidden className="pointer-events-none fixed inset-0 hidden overflow-hidden sm:block">
        {[["7%", "14%", 10, "#E76F51", .18], ["18%", "70%", 8, "#2A9D8F", .22], ["30%", "38%", 12, "#E9C46A", .3], ["72%", "20%", 9, "#2A9D8F", .2], ["88%", "62%", 12, "#E9C46A", .3], ["80%", "88%", 7, "#264653", .18], ["94%", "10%", 6, "#E76F51", .2]].map(([l, t, s, c, o], i) => (
          <i key={i} className="absolute rounded-full" style={{ left: l as string, top: t as string, width: s as number, height: s as number, background: c as string, opacity: o as number }} />
        ))}
      </div>

      <main className="relative flex flex-1 items-start justify-center px-4 pt-8 sm:items-center sm:pt-12">
        <div className={clsx("flex w-full max-w-md flex-col px-2 sm:px-6", busy && "[&_form]:opacity-90")}>
          <Link to="/" className="mb-7 w-fit" aria-label="NALIMAT home"><Logo /></Link>

          {step === "email" && (
            <form onSubmit={submitEmail} noValidate className="flex min-h-[400px] flex-col animate-in">
              <h1 className="text-2xl font-semibold text-ink">Sign in</h1>
              <p className="mb-6 mt-2 text-[15px] text-ink-2">{role === "admin" ? "Sign in to the NALIMAT admin console." : "Sign in to track your projects, invoices and support requests."}</p>
              {RoleSwitch}
              <Input label="Email address" type="email" autoComplete="username" autoFocus value={f.email} onChange={set("email")} error={err.email} />
              <button type="button" onClick={() => go("forgot")} className="mt-3 w-fit text-sm font-semibold text-[#1F5F72] hover:underline">Forgot password?</button>
              <Actions left={role === "client" ? <TextBtn onClick={() => go("signup")}>Create account</TextBtn> : undefined} submit="Next" />
            </form>
          )}

          {step === "password" && (
            <form onSubmit={submitPassword} noValidate className="flex min-h-[400px] flex-col animate-in">
              <h1 className="text-2xl font-semibold text-ink">
                Welcome <span className="ml-1 rounded-full bg-brand-50 px-2 align-middle text-xs font-bold leading-5 text-brand">{role === "admin" ? "Admin" : "Client"}</span>
              </h1>
              <button type="button" onClick={() => go("email")} className="mb-7 mt-3 flex h-9 w-fit max-w-full items-center gap-2 rounded-full border border-[#C4C7C5] py-0 pl-1 pr-3 text-sm font-medium hover:bg-cream-200" title="Use a different account">
                <span className="grid size-7 place-items-center rounded-full bg-brand text-xs font-bold uppercase text-white">{f.email[0]}</span>
                <span className="truncate">{f.email}</span><ChevronDown className="size-4 shrink-0 text-ink-3" />
              </button>
              <Input label="Password" type={showPw ? "text" : "password"} autoComplete="current-password" autoFocus value={f.password} onChange={set("password")} error={err.password} />
              <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-sm text-ink">
                <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} className="size-[18px] accent-brand" /> Show password
              </label>
              <Actions left={<TextBtn onClick={() => go("forgot")}>Forgot password?</TextBtn>} submit="Sign in" />
            </form>
          )}

          {step === "signup" && (
            <form onSubmit={submitSignup} noValidate className="flex flex-col gap-4 animate-in">
              <div>
                <h1 className="text-2xl font-semibold text-ink">Create your account</h1>
                <p className="mt-2 text-[15px] text-ink-2">Create a client account to track your projects, invoices and support requests.</p>
              </div>
              <Input label="Full name" autoComplete="name" autoFocus value={f.name} onChange={set("name")} error={err.name} />
              <Input label="Email address" type="email" autoComplete="email" value={f.suEmail} onChange={set("suEmail")} error={err.suEmail} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Password" type="password" autoComplete="new-password" value={f.suPw} onChange={set("suPw")} error={err.suPw} />
                <Input label="Confirm" type="password" autoComplete="new-password" value={f.suCf} onChange={set("suCf")} error={err.suCf} />
              </div>
              <p className="text-[13px] text-ink-3">Use 8 or more characters with a mix of letters and numbers.</p>
              <Actions left={<TextBtn onClick={() => { setRole("client"); go("email"); }}>Sign in instead</TextBtn>} submit="Create" />
            </form>
          )}

          {step === "forgot" && (
            <form onSubmit={submitForgot} noValidate className="flex min-h-[340px] flex-col animate-in">
              <h1 className="text-2xl font-semibold text-ink">Account recovery</h1>
              <p className="mb-7 mt-2 text-[15px] text-ink-2">Enter the email on your account and we'll send you a link to reset your password.</p>
              <Input label="Email address" type="email" autoComplete="email" autoFocus value={f.fpEmail} onChange={set("fpEmail")} error={err.fpEmail} />
              <Actions left={<TextBtn onClick={() => go("email")}>Back to sign in</TextBtn>} submit="Send link" />
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={submitReset} noValidate className="flex flex-col gap-4 animate-in">
              <div>
                <h1 className="text-2xl font-semibold text-ink">Set a new password</h1>
                <p className="mt-2 text-[15px] text-ink-2">Choose a new password for your NALIMAT account.</p>
              </div>
              <Input label="New password" type="password" autoComplete="new-password" autoFocus value={f.rsPw} onChange={set("rsPw")} error={err.rsPw} />
              <Input label="Confirm new password" type="password" autoComplete="new-password" value={f.rsCf} onChange={set("rsCf")} error={err.rsCf} />
              <Actions submit="Save password" />
            </form>
          )}
        </div>
      </main>

      <footer className="relative mx-auto flex w-full max-w-md items-center justify-between gap-3 px-6 pb-6 pt-4 text-xs text-ink-3">
        <Link to="/" className="flex items-center gap-1 rounded px-1 py-1.5 hover:text-ink"><ArrowLeft className="size-3.5" />nalimat.com</Link>
        <nav className="flex gap-1"><a href="mailto:info@nalimat.com" className="rounded px-2 py-1.5 hover:bg-black/5 hover:text-ink">Help</a></nav>
      </footer>
    </div>
  );
}
