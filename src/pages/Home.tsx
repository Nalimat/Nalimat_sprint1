import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { clsx } from "clsx";
import {
  ArrowRight, BarChart3, Briefcase, Check, Eye, Globe, GraduationCap, Mail, Menu, MonitorSmartphone, PenTool,
  Smartphone, Store, Target, TrendingUp, UserRound, X, Sparkles, Layers,
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { HOME_FOR } from "../auth/RequireRole";
import { Logo } from "../components/ui/Misc";

const NAV = [["#about", "About"], ["#services", "Services"], ["#products", "Products"], ["#process", "How we work"], ["#contact", "Contact"]];

const SERVICES = [
  { icon: Globe, tone: "bg-brand-50 text-brand", title: "Website Development", text: "Professional, responsive websites for businesses, shops, startups and brands to establish their digital presence." },
  { icon: Smartphone, tone: "bg-teal-50 text-teal-700", title: "Mobile Applications", text: "User-friendly mobile applications designed to streamline operations, improve accessibility and connect customers." },
  { icon: BarChart3, tone: "bg-mustard-50 text-mustard-800", title: "Business Software", text: "Digital tools for billing, management, monitoring, tracking and business workflows." },
  { icon: PenTool, tone: "bg-coral-50 text-coral-800", title: "UI/UX & Product Design", text: "Simple, intuitive and thoughtfully designed digital experiences for websites, apps and software." },
];
const PRODUCTS = [
  { mark: "I", color: "#E76F51", name: "INVOICY", sub: "Quotation & invoice management", tag: ["In development", "bg-mustard-50 text-mustard-800"],
    text: "A quotation and invoice management application for small businesses, shop owners, freelancers and service providers — create quotations, generate invoices and organise billing in one place.",
    feats: ["Professional quotations", "Tax invoices", "Customer & business details", "Quotation & invoice status", "Business-ready documents", "Letterhead formats"],
    quote: "A smarter way to manage your business paperwork." },
  { mark: "S", color: "#264653", name: "STUDATA", sub: "Student monitoring & management", tag: ["Upcoming", "bg-coral-50 text-coral-800"],
    text: "A digital platform that helps educational institutions monitor, manage and organise student information, activities and progress through one centralised system.",
    feats: ["Student profiles", "Attendance tracking", "Academic progress", "Activity tracking", "Reports & analytics", "Parent & teacher communication"],
    quote: "Designed to bring student information and monitoring together." },
];
const WHY = [
  { icon: Target, tone: "bg-brand-50 text-brand", title: "Built around real problems", text: "Practical solutions rather than unnecessary complexity." },
  { icon: UserRound, tone: "bg-teal-50 text-teal-700", title: "Simple and user-friendly", text: "Technology should be easy for everyone to use." },
  { icon: TrendingUp, tone: "bg-mustard-50 text-mustard-800", title: "Affordable and scalable", text: "Solutions designed to support businesses as they grow." },
  { icon: Layers, tone: "bg-coral-50 text-coral-800", title: "Design meets technology", text: "UI/UX design, development and functionality together." },
  { icon: Briefcase, tone: "bg-sandy-50 text-sandy-800", title: "One technology partner", text: "From idea and design to development and deployment." },
];
const STEPS = [
  ["Understand", "We understand your business, needs, challenges and goals.", "#264653"],
  ["Design", "We create intuitive interfaces and plan the right digital experience.", "#2A9D8F"],
  ["Develop", "We build reliable websites, mobile apps and software solutions.", "#C9A13F"],
  ["Launch", "We test, deploy and deliver your digital product.", "#E08A4B"],
  ["Grow", "We support improvements, updates and future expansion.", "#E76F51"],
];
const SEGMENTS = [
  { icon: Store, tone: "bg-brand-50 text-brand", title: "Retail shops & stores", text: "Billing tools, websites, digital catalogues and practical business solutions." },
  { icon: Briefcase, tone: "bg-teal-50 text-teal-700", title: "Small businesses", text: "Custom websites, applications and digital tools to improve daily operations." },
  { icon: TrendingUp, tone: "bg-mustard-50 text-mustard-800", title: "Growing companies", text: "Digital platforms, management tools and custom software to support growth." },
  { icon: GraduationCap, tone: "bg-coral-50 text-coral-800", title: "Schools & institutions", text: "Student monitoring, digital management and education technology." },
];

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }}
      className={clsx("transition duration-700 ease-out motion-reduce:transition-none", seen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0", className)}>
      {children}
    </div>
  );
}

function Eyebrow({ children, center }: { children: ReactNode; center?: boolean }) {
  return (
    <div className={clsx("mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[.1em] text-teal", center && "justify-center")}>
      <span className="h-0.5 w-[18px] rounded bg-coral" />{children}
    </div>
  );
}

function Icon({ icon: I, tone, size = "md" }: { icon: typeof Globe; tone: string; size?: "md" | "lg" }) {
  return <span className={clsx("grid shrink-0 place-items-center", tone, size === "lg" ? "size-12 rounded-xl" : "size-11 rounded-[10px]")}><I className="size-[22px]" strokeWidth={1.9} /></span>;
}

export default function Home() {
  const { profile } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.title = "NALIMAT Technology – Technology that simplifies business";
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <div className="bg-white text-ink [scroll-padding-top:80px]">
      {/* Header */}
      <header className={clsx("sticky top-0 z-30 border-b bg-white/90 backdrop-blur-md transition-colors", scrolled ? "border-line" : "border-transparent")}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:h-[68px] sm:px-6">
          <a href="#top" aria-label="NALIMAT Technology home"><Logo /></a>
          <nav className="hidden gap-1 lg:flex" aria-label="Main">
            {NAV.map(([h, l]) => <a key={h} href={h} className="rounded-md px-3 py-2 text-[15px] font-medium text-ink-2 hover:bg-cream-200 hover:text-ink">{l}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {profile ? (
              <Link to={HOME_FOR[profile.role]} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-600">Dashboard <ArrowRight className="size-4" /></Link>
            ) : (
              <>
                <Link to="/login" className="hidden h-10 items-center rounded-lg px-4 text-sm font-semibold text-brand hover:bg-cream-200 sm:inline-flex">Sign in</Link>
                <Link to="/login?as=client&mode=signup" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-600">Sign up</Link>
              </>
            )}
            <button onClick={() => setMenu((m) => !m)} className="grid size-10 place-items-center rounded-lg text-ink-2 hover:bg-cream-200 lg:hidden" aria-label="Menu" aria-expanded={menu}>
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-line bg-white px-4 pb-4 pt-2 lg:hidden animate-in" aria-label="Mobile">
            {NAV.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-3 text-base font-medium text-ink-2 hover:bg-cream-200">{l}</a>)}
            {!profile && <Link to="/login" className="mt-1 block rounded-lg px-3 py-3 text-base font-semibold text-brand hover:bg-cream-200">Sign in</Link>}
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero */}
        <section className="relative overflow-hidden py-14 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_.95fr]">
            <div className="animate-in">
              <Eyebrow>Technology that simplifies business</Eyebrow>
              <h1 className="text-[34px] font-bold leading-[1.15] tracking-tight sm:text-5xl sm:leading-[1.12] lg:text-[52px]">
                Technology built for the{" "}
                <em className="relative whitespace-nowrap not-italic text-brand">way you work.<span className="absolute inset-x-0 bottom-1 -z-10 h-2 rounded-sm bg-mustard/45" /></em>
              </h1>
              <p className="mb-8 mt-5 max-w-xl text-lg leading-8 text-ink-2">We help small businesses, shops and growing companies simplify their operations through thoughtfully designed websites, applications and digital solutions.</p>
              <div className="flex flex-wrap gap-3">
                <a href="#contact" className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand px-6 text-[15px] font-semibold text-white shadow-sm hover:bg-brand-600">Start a project <ArrowRight className="size-4" /></a>
                <a href="#services" className="inline-flex h-12 items-center rounded-lg border border-[#C9C6BF] bg-white px-6 text-[15px] font-semibold hover:bg-cream-200">Explore our solutions</a>
              </div>
              <p className="mt-5 text-sm text-ink-3">Websites · Mobile apps · Business software · UI/UX design</p>
            </div>

            {/* product window */}
            <div className="relative mx-auto w-full max-w-lg" aria-hidden>
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_60px_-24px_rgba(38,70,83,.28)]">
                <div className="flex h-9 items-center gap-1.5 border-b border-line bg-[#FBFAF8] px-3.5">
                  <i className="size-2 rounded-full bg-[#DDD8D0]" /><i className="size-2 rounded-full bg-[#DDD8D0]" /><i className="size-2 rounded-full bg-[#DDD8D0]" />
                  <span className="ml-3 h-[18px] max-w-[220px] flex-1 rounded-full bg-[#F0EDE7]" />
                </div>
                <div className="grid min-h-[280px] sm:grid-cols-[110px_1fr]">
                  <div className="hidden flex-col gap-2.5 border-r border-line bg-[#FBFAF8] p-3 sm:flex">
                    <b className="h-2 w-[70%] rounded bg-brand" />{[100, 80, 60, 100, 70].map((w, i) => <b key={i} className="h-2 rounded bg-[#E5E1DA]" style={{ width: `${w}%` }} />)}
                  </div>
                  <div className="grid content-start gap-3.5 p-4">
                    <div className="grid grid-cols-3 gap-2.5">
                      {[["Invoices", "128"], ["Paid", "94%"], ["Customers", "46"]].map(([k, v]) => (
                        <div key={k} className="rounded-[10px] border border-line px-3 py-2"><small className="block text-[11px] font-semibold text-ink-3">{k}</small><strong className="text-xl font-bold">{v}</strong></div>
                      ))}
                    </div>
                    <div className="rounded-[10px] border border-line p-3">
                      <svg viewBox="0 0 300 90" className="h-[86px] w-full" preserveAspectRatio="none">
                        <defs><linearGradient id="hg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2A9D8F" stopOpacity=".22" /><stop offset="1" stopColor="#2A9D8F" stopOpacity="0" /></linearGradient></defs>
                        <path d="M0 70 C 30 66, 50 52, 80 56 S 130 40, 160 44 S 220 18, 250 24 S 285 10, 300 8 V90 H0Z" fill="url(#hg)" />
                        <path d="M0 70 C 30 66, 50 52, 80 56 S 130 40, 160 44 S 220 18, 250 24 S 285 10, 300 8" fill="none" stroke="#264653" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -left-3 bottom-8 hidden items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 text-[13px] shadow-lift sm:flex">
                <span className="grid size-8 place-items-center rounded-lg bg-teal-50 text-teal-700"><Check className="size-4" strokeWidth={2.6} /></span>
                <div><b className="block">Invoice sent</b><span className="text-ink-3">INV-0128 · just now</span></div>
              </div>
              <div className="absolute -right-3 -top-5 hidden items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 text-[13px] shadow-lift sm:flex">
                <span className="grid size-8 place-items-center rounded-lg bg-mustard-50 text-mustard-800"><MonitorSmartphone className="size-4" /></span>
                <div><b className="block">App launched</b><span className="text-ink-3">Live on Android &amp; iOS</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="border-y border-line bg-[#F7F5F1]" aria-label="Company highlights">
          <div className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
            {[["4", "Core services", "Websites, mobile apps, business software and UI/UX design."], ["2", "Own products", "Invoicy in development, Studata coming next."], ["5", "Step delivery process", "Understand, design, develop, launch and grow."], ["1", "Technology partner", "From idea and design through development and deployment."]].map(([n, t, d], i) => (
              <Reveal key={t} delay={i * 60} className={clsx("py-6 pr-4 sm:py-7", i % 2 === 1 && "pl-4 sm:pl-6", i > 1 && "border-t border-line lg:border-t-0", i > 0 && "lg:border-l lg:border-line lg:pl-6")}>
                <strong className="block text-3xl font-bold tracking-tight text-brand sm:text-4xl">{n}</strong>
                <b className="mt-1 block text-[15px] font-bold">{t}</b>
                <p className="mt-0.5 text-sm leading-[21px] text-ink-3">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <Eyebrow>About NALIMAT</Eyebrow>
              <h2 className="mb-4 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">We turn ideas into digital solutions.</h2>
              <p className="mb-4 text-[17px] leading-[29px] text-ink-2">NALIMAT Technology is a technology-driven company focused on creating digital solutions that help businesses, entrepreneurs and institutions work smarter.</p>
              <p className="text-[17px] leading-[29px] text-ink-2">From websites and mobile applications to our own software products, we combine technology, design and innovation to solve real-world challenges — making technology accessible, efficient and meaningful for businesses of every size.</p>
            </Reveal>
            <div className="grid gap-4">
              {[{ icon: Target, tone: "bg-teal-50 text-teal-700", k: "Our mission", v: "To simplify everyday business and organizational operations through accessible, reliable and user-friendly technology." },
                { icon: Eye, tone: "bg-coral-50 text-coral-800", k: "Our vision", v: "To become a trusted technology partner for businesses and institutions by building innovative digital products that make everyday work easier." }].map((m, i) => (
                <Reveal key={m.k} delay={i * 80} className="flex gap-4 rounded-xl border border-line bg-white p-6">
                  <Icon icon={m.icon} tone={m.tone} />
                  <div><small className="mb-1 block text-xs font-bold uppercase tracking-[.1em] text-ink-3">{m.k}</small><p className="leading-relaxed">{m.v}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="bg-[#F7F5F1] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mb-12 max-w-2xl">
              <Eyebrow>What we do</Eyebrow>
              <h2 className="mb-3.5 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">Services built around your business</h2>
              <p className="text-[17px] leading-7 text-ink-2">One team for everything digital — from the first sketch to a product your customers use every day.</p>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((s, i) => (
                <Reveal key={s.title} delay={i * 60} className="rounded-xl border border-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-7">
                  <Icon icon={s.icon} tone={s.tone} size="lg" />
                  <h3 className="mb-2 mt-5 text-lg font-bold">{s.title}</h3>
                  <p className="text-[15px] leading-6 text-ink-2">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Products */}
        <section id="products" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mb-12 max-w-2xl">
              <Eyebrow>Our products</Eyebrow>
              <h2 className="mb-3.5 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">Software we build and own</h2>
              <p className="text-[17px] leading-7 text-ink-2">Alongside client work, we build products that solve everyday problems for businesses and schools.</p>
            </Reveal>
            <div className="grid gap-6 lg:grid-cols-2">
              {PRODUCTS.map((p, i) => (
                <Reveal key={p.name} delay={i * 80} className="flex flex-col rounded-2xl border border-line bg-white p-6 sm:p-8">
                  <div className="mb-5 flex flex-wrap items-center gap-3.5">
                    <span className="grid size-[52px] place-items-center rounded-xl text-[22px] font-extrabold text-white" style={{ background: p.color }}>{p.mark}</span>
                    <div><h3 className="text-[22px] font-bold tracking-[.06em]">{p.name}</h3><span className="text-sm text-ink-3">{p.sub}</span></div>
                    <span className={clsx("ml-auto rounded-full px-2.5 text-xs font-bold leading-[22px]", p.tag[1])}>{p.tag[0]}</span>
                  </div>
                  <p className="mb-5 text-[15px] leading-relaxed text-ink-2">{p.text}</p>
                  <ul className="mb-6 grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
                    {p.feats.map((f) => <li key={f} className="flex gap-2.5 text-[14.5px]"><Check className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.6} />{f}</li>)}
                  </ul>
                  <blockquote className="mt-auto border-t border-line pt-4 text-[15px] font-semibold text-brand">{p.quote}</blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Why */}
        <section className="bg-[#F7F5F1] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mx-auto mb-12 max-w-2xl text-center">
              <Eyebrow center>Why NALIMAT</Eyebrow>
              <h2 className="text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">Practical technology, thoughtfully made</h2>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {WHY.map((w, i) => (
                <Reveal key={w.title} delay={i * 50} className="rounded-xl border border-line bg-white p-6">
                  <Icon icon={w.icon} tone={w.tone} size="lg" />
                  <h3 className="mb-1.5 mt-5 font-bold">{w.title}</h3>
                  <p className="text-[15px] leading-6 text-ink-2">{w.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="bg-[#F7F5F1] pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mb-12 max-w-2xl">
              <Eyebrow>How we work</Eyebrow>
              <h2 className="mb-3.5 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">A clear, five-step process</h2>
              <p className="text-[17px] leading-7 text-ink-2">You always know what's happening, what's next and when it will be ready.</p>
            </Reveal>
            <ol className="relative grid gap-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
              <span aria-hidden className="absolute left-[22px] right-[22px] top-[21px] hidden h-0.5 bg-[repeating-linear-gradient(90deg,#D6D2CA_0_6px,transparent_6px_12px)] lg:block" />
              {STEPS.map(([t, d, c], i) => (
                <Reveal key={t} delay={i * 60} className="relative">
                  <span className="relative mb-4 grid size-11 place-items-center rounded-full font-bold text-white shadow-[0_0_0_6px_#F7F5F1]" style={{ background: c }}>{i + 1}</span>
                  <h3 className="mb-1.5 text-lg font-bold">{t}</h3>
                  <p className="text-[15px] leading-6 text-ink-2">{d}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Segments */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mb-10 max-w-2xl">
              <Eyebrow>Who we serve</Eyebrow>
              <h2 className="text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">Made for businesses and institutions of every size</h2>
            </Reveal>
            <div className="grid gap-x-12 sm:grid-cols-2">
              {SEGMENTS.map((s, i) => (
                <Reveal key={s.title} delay={i * 50} className="flex gap-4 border-t border-line py-6">
                  <Icon icon={s.icon} tone={s.tone} />
                  <div><h3 className="mb-1 text-lg font-bold">{s.title}</h3><p className="text-[15px] leading-6 text-ink-2">{s.text}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="contact" className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="relative grid items-center gap-8 overflow-hidden rounded-[20px] bg-brand p-8 text-white sm:p-14 lg:grid-cols-[1fr_auto]">
              <span aria-hidden className="pointer-events-none absolute -bottom-32 -right-24 size-80 rounded-full border-[28px] border-mustard/15 shadow-[0_0_0_28px_rgba(42,157,143,.12),0_0_0_56px_rgba(231,111,81,.08)]" />
              <div className="relative">
                <h2 className="mb-2.5 text-[28px] font-bold leading-tight tracking-tight sm:text-4xl">Have a project in mind?</h2>
                <p className="max-w-xl text-[17px] leading-7 text-white/80">Tell us what you're building. Write to <a href="mailto:info@nalimat.com" className="font-semibold text-mustard hover:underline">info@nalimat.com</a> or create an account to track your project with us.</p>
              </div>
              <div className="relative flex flex-wrap gap-3">
                <Link to="/login?as=client&mode=signup" className="inline-flex h-12 items-center gap-2 rounded-lg bg-mustard px-6 text-[15px] font-semibold text-[#1F2A2E] hover:bg-[#F0D08A]"><Sparkles className="size-4" />Sign up</Link>
                <a href="mailto:info@nalimat.com" className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/35 px-6 text-[15px] font-semibold hover:border-white/60 hover:bg-white/10"><Mail className="size-4" />Email us</a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-10 text-sm text-ink-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
          <span>&copy; {new Date().getFullYear()} NALIMAT Technology. Technology that simplifies business.</span>
          <nav className="flex flex-wrap gap-5" aria-label="Footer">
            <a href="#about" className="hover:text-ink">About</a><a href="#services" className="hover:text-ink">Services</a><a href="#products" className="hover:text-ink">Products</a><Link to="/login" className="hover:text-ink">Sign in</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
