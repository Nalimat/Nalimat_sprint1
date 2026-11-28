import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/ui/Button";
import { Card, CardHeader, PageHeader } from "../components/ui/Card";
import { Input } from "../components/ui/Field";
import { Avatar } from "../components/ui/Misc";
import { useToast } from "../components/ui/Toast";
import { supabase } from "../lib/supabase";

export default function Account() {
  const { profile, refreshProfile } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ full_name: "", company: "", phone: "", gstin: "" });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ a: "", b: "" });
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (profile) setF({ full_name: profile.full_name, company: profile.company, phone: profile.phone, gstin: profile.gstin });
  }, [profile]);
  if (!profile) return null;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: f.full_name.trim(), company: f.company.trim(), phone: f.phone.trim(), gstin: f.gstin.trim().toUpperCase(),
    }).eq("id", profile.id);
    setSaving(false);
    if (error) return toast("Couldn't save", error.message, "error");
    await refreshProfile();
    toast("Details saved", "Your account details were updated.");
  };

  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.a.length < 8) return setPwErr("Use 8 characters or more");
    if (pw.a !== pw.b) return setPwErr("Passwords don't match");
    setPwSaving(true);
    const { error } = await supabase.auth.updateUser({ password: pw.a });
    setPwSaving(false);
    if (error) return setPwErr(error.message);
    setPw({ a: "", b: "" });
    toast("Password changed", "Use your new password next time you sign in.");
  };

  const name = profile.full_name || profile.email;
  return (
    <>
      <PageHeader title="Account" desc="Your contact details and password." />
      <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="flex flex-col items-center p-6 text-center">
          <Avatar name={name} size="xl" />
          <p className="mt-3 font-semibold text-ink">{name}</p>
          <p className="break-all text-sm text-ink-2">{profile.email}</p>
          <span className="mt-3 rounded bg-teal-50 px-2 text-[11px] font-bold uppercase leading-5 text-teal-700">{profile.role}</span>
        </Card>
        <div className="grid gap-6">
          <Card>
            <CardHeader title="Profile" sub={profile.role === "client" ? "Used on your invoices" : undefined} />
            <form onSubmit={save} className="grid gap-4 p-5 sm:grid-cols-2">
              <Input label="Full name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
              <Input label="Company" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />
              <Input label="Email" value={profile.email} disabled hint="Contact us to change your email." />
              <Input label="Phone" type="tel" placeholder="+91" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              <Input className="sm:col-span-2" label="GSTIN" placeholder="Optional" value={f.gstin} onChange={(e) => setF({ ...f, gstin: e.target.value })} />
              <div className="flex justify-end sm:col-span-2"><Button type="submit" loading={saving}>Save changes</Button></div>
            </form>
          </Card>
          <Card>
            <CardHeader title="Change password" />
            <form onSubmit={changePw} className="grid gap-4 p-5 sm:grid-cols-2">
              <Input label="New password" type="password" autoComplete="new-password" value={pw.a} error={pwErr} onChange={(e) => { setPw({ ...pw, a: e.target.value }); setPwErr(""); }} />
              <Input label="Confirm new password" type="password" autoComplete="new-password" value={pw.b} onChange={(e) => { setPw({ ...pw, b: e.target.value }); setPwErr(""); }} />
              <div className="flex justify-end sm:col-span-2"><Button type="submit" variant="secondary" loading={pwSaving}>Update password</Button></div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
