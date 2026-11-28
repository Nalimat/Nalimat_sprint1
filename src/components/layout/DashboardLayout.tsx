import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { clsx } from "clsx";
import { LogOut, Menu, User, X } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { Avatar, LogoMark } from "../ui/Misc";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

export interface NavItem { to: string; label: string; icon: ComponentType<{ className?: string }>; badge?: number; end?: boolean }
export interface NavGroup { heading?: string; items: NavItem[] }

interface Props {
  groups: NavGroup[];
  workspace: { name: string; type: string };
  tag: string;
  accountPath: string;
  aside?: ReactNode;
  topAction?: ReactNode;
}

function ProfileMenu({ accountPath, tag }: { accountPath: string; tag: string }) {
  const { profile, signOut } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  if (!profile) return null;
  const name = profile.full_name || profile.email;
  const logout = async () => { setLeaving(true); await signOut(); nav("/login", { replace: true }); };
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="rounded-full ring-teal/40 transition hover:ring-4" aria-haspopup="menu" aria-expanded={open} aria-label="Your profile">
        <Avatar name={name} size="sm" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+10px)] z-40 w-72 rounded-xl bg-white p-2 shadow-lift animate-in">
          <div className="flex items-center gap-3 p-2.5">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{name}</p>
              <p className="truncate text-[13px] text-ink-2">{profile.email}</p>
              <span className="mt-1 inline-block rounded bg-teal-50 px-1.5 text-[11px] font-bold leading-[18px] text-teal-700">{tag}</span>
            </div>
          </div>
          <div className="my-1.5 h-px bg-line" />
          <Link to={accountPath} onClick={() => setOpen(false)} role="menuitem" className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink hover:bg-cream-300">
            <User className="size-4 text-ink-2" />Account
          </Link>
          <button onClick={() => { setOpen(false); setConfirm(true); }} role="menuitem" className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-semibold text-coral-800 hover:bg-coral-50">
            <LogOut className="size-4" />Log out
          </button>
        </div>
      )}
      {confirm && (
        <Modal title="Log out?" onClose={() => !leaving && setConfirm(false)}
          footer={<>
            <Button variant="secondary" onClick={() => setConfirm(false)} disabled={leaving} autoFocus>Stay signed in</Button>
            <Button variant="danger" onClick={logout} loading={leaving}>{leaving ? "Logging out…" : "Log out"}</Button>
          </>}>
          <p className="text-[15px] text-ink-2">You'll be signed out of <b className="font-semibold text-ink">{profile.email}</b> on this device. You can sign back in anytime.</p>
        </Modal>
      )}
    </div>
  );
}

export function DashboardLayout({ groups, workspace, tag, accountPath, aside, topAction }: Props) {
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();
  useEffect(() => { setMobile(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    const items = groups.flatMap((g) => g.items);
    const hit = items.find((i) => i.to === loc.pathname) ?? items.find((i) => !i.end && loc.pathname.startsWith(i.to));
    document.title = `${hit?.label ?? tag} – NALIMAT ${tag}`;
  }, [loc.pathname, groups, tag]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-4 pb-4 pt-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand font-bold text-mustard">{(workspace.name[0] || "N").toUpperCase()}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold leading-tight text-ink">{workspace.name}</p>
          <p className="text-xs text-ink-3">{workspace.type}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 pb-3" aria-label="Main">
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.heading && <p className="px-2 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-wide text-ink-3">{g.heading}</p>}
            {g.items.map(({ to, label, icon: Icon, badge, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx("flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors",
                    isActive ? "bg-brand-100 text-brand" : "text-ink-2 hover:bg-black/5 hover:text-ink")
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="size-[18px] shrink-0" />
                    <span className="truncate">{label}</span>
                    {!!badge && <span className={clsx("ml-auto rounded-full px-1.5 text-xs font-bold leading-4", isActive ? "bg-brand text-white" : "bg-black/5 text-ink-2")}>{badge}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {aside && <div className="p-3">{aside}</div>}
    </div>
  );

  return (
    <div className="min-h-dvh bg-white">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white/95 px-3 backdrop-blur sm:px-4">
        <button onClick={() => setMobile(true)} className="grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-black/5 lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <Link to="/" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-black/5">
          <LogoMark size={28} />
          <span className="hidden text-[15px] font-extrabold tracking-[.12em] text-brand sm:inline">NALIMAT</span>
        </Link>
        <span className="hidden rounded bg-mustard-50 px-2 text-[11px] font-bold uppercase leading-5 tracking-wide text-mustard-800 sm:inline">{tag}</span>
        <div className="ml-auto flex items-center gap-2">
          {topAction}
          <ProfileMenu accountPath={accountPath} tag={tag} />
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 border-r border-line bg-cream-200 lg:block">{sidebar}</aside>

        {mobile && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-[#2D2319]/50 animate-in" onClick={() => setMobile(false)} />
            <aside className="absolute inset-y-0 left-0 w-[82%] max-w-xs bg-cream-200 shadow-lift animate-in">
              <button onClick={() => setMobile(false)} className="absolute right-3 top-4 grid size-8 place-items-center rounded-full text-ink-2 hover:bg-black/5" aria-label="Close menu">
                <X className="size-4" />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          <div key={loc.pathname} className="mx-auto max-w-6xl px-4 pb-16 pt-6 animate-in sm:px-6 lg:px-10 lg:pt-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
