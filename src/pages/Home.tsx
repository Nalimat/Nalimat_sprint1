import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { clsx } from "clsx";
import {
  BarChart3, Briefcase, Check, Globe, GraduationCap, Mail, Menu, PenTool, Smartphone, Store, TrendingUp, X,
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { HOME_FOR } from "../auth/RequireRole";
import { LogoMark } from "../components/ui/Misc";

type Icon = LucideIcon;

const NAV = [["#services", "Services"], ["#products", "Products"], ["#process", "How we work"], ["#contact", "Contact"]] as const;

const SERVICES: { icon: Icon; title: string; text: string; examples: string }[] = [
  { icon: Globe, title: "Websites", text: "Fast, responsive sites that explain what you do and bring in enquiries.", examples: "Shop catalogues, school sites, company profiles" },
  { icon: Smartphone, title: "Mobile apps", text: "Android and iOS apps your customers and staff will actually open.", examples: "Bookings, delivery tracking, field staff apps" },
  { icon: BarChart3, title: "Business software", text: "Billing, stock, attendance and reports, built around your daily routine.", examples: "GST billing, inventory, dashboards" },
  { icon: PenTool, title: "UI/UX design", text: "Clear screens and flows, tested before a line of code is written.", examples: "App redesigns, prototypes, design systems" },
];

const STEPS = [
  ["Understand", "We sit with you, learn how the work happens today and agree what success looks like."],
  ["Design", "You see and click through the screens before we build, so changes are cheap."],
  ["Develop", "We build in short cycles and show progress every week in your client portal."],
  ["Launch", "We test on real devices, deploy, and train your team to use it."],
  ["Grow", "We stay on for fixes, updates and the next feature you need."],
];

const SEGMENTS: { icon: Icon; title: string; text: string }[] = [
  { icon: Store, title: "Retail shops", text: "Billing, digital catalogues and a website customers can find." },
  { icon: Briefcase, title: "Small businesses", text: "Tools that replace notebooks, spreadsheets and WhatsApp threads." },
  { icon: TrendingUp, title: "Growing companies", text: "Custom software that keeps up as teams and branches grow." },
  { icon: GraduationCap, title: "Schools", text: "Student records, attendance and parent communication in one place." },
];

const ITEMS = [
  ["Cotton saree", "4", "6,800.00"],
  ["Silk dupatta", "2", "2,400.00"],
  ["Blouse stitching", "1", "300.00"],
];

/** The hero's one orchestrated moment: an Invoicy invoice fills in, then gets stamped paid. */
function InvoiceDemo() {
  return (
    <figure className="relative mx-auto w-full max-w-[440px]">
      <div className="relative rounded-2xl bg-white p-5 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,.55),0_0_0_1px_rgba(255,255,255,.06)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[15px] font-bold leading-tight">Sri Murugan Textiles</p>
            <p className="mt-0.5 text-xs text-ink-3">GSTIN 33ABCDE1234F1Z5</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-ink-3">Tax invoice</p>
            <p className="font-mono text-[13px] font-semibold">INV-0142</p>
          </div>
        </div>

        <table className="mt-6 w-full text-[13px]">
          <thead>
            <tr className="border-b border-rule text-left text-xs text-ink-3">
              <th className="pb-2 font-medium">Item</th><th className="pb-2 text-right font-medium">Qty</th><th className="pb-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map(([n, q, a], i) => (
              <tr key={n} className="animate-row border-b border-rule/70" style={{ animationDelay: `${350 + i * 220}ms` }}>
                <td className="py-2.5">{n}</td><td className="py-2.5 text-right text-ink-2">{q}</td><td className="py-2.5 text-right">₹{a}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-4 grid animate-row gap-1.5 text-[13px]" style={{ animationDelay: "1050ms" }}>
          <div className="flex justify-between text-ink-2"><dt>Subtotal</dt><dd>₹9,500.00</dd></div>
          <div className="flex justify-between text-ink-2"><dt>CGST 2.5%</dt><dd>₹237.50</dd></div>
          <div className="flex justify-between text-ink-2"><dt>SGST 2.5%</dt><dd>₹237.50</dd></div>
          <div className="mt-2 flex items-baseline justify-between border-t border-ink pt-3">
            <dt className="font-semibold">Total</dt><dd className="text-2xl font-bold tracking-tight">₹9,975.00</dd>
          </div>
        </dl>

        {/* stamp sits in the empty middle of the totals block, between labels and amounts */}
        <div aria-hidden className="pointer-events-none absolute bottom-[86px] left-[34%] sm:bottom-[98px] sm:left-[36%]">
          <div className="animate-stamp rounded-lg border-[3px] border-mustard bg-white/85 px-3 py-1.5 text-mustard-800" style={{ animationDelay: "1500ms" }}>
            <p className="text-lg font-extrabold leading-none tracking-wide">PAID</p>
            <p className="mt-0.5 whitespace-nowrap text-[10px] font-semibold leading-none">via UPI, 28 Nov</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[13px] text-white/60">Invoicy, our billing app for shops. Launching early 2027.</figcaption>
    </figure>
  );
}

export default function Home() {
  const { profile } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.title = "NALIMAT Technology – Software for small businesses, shops and schools";
    const f = () => setScrolled(window.scrollY > 24);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  const signupHref = "/login?as=client&mode=signup";

  return (
    <div className="bg-white text-ink">
      {/* ---------- Header ---------- */}
      <header className={clsx("fixed inset-x-0 top-0 z-30 transition-colors duration-300",
        scrolled || menu ? "border-b border-rule bg-white/90 text-ink backdrop-blur-md" : "border-b border-transparent text-white")}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5" aria-label="NALIMAT Technology home">
            <LogoMark size={30} />
            <span className="text-[17px] font-bold tracking-tight">Nalimat</span>
          </a>
          <nav className="hidden gap-1 md:flex" aria-label="Main">
            {NAV.map(([h, l]) => (
              <a key={h} href={h} className={clsx("rounded-md px-3 py-2 text-[14.5px] font-medium transition-colors",
                scrolled ? "text-ink-2 hover:bg-mist hover:text-ink" : "text-white/75 hover:bg-white/10 hover:text-white")}>{l}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {profile ? (
              <Link to={HOME_FOR[profile.role]} className="inline-flex h-9 items-center rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-teal-700">Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className={clsx("hidden h-9 items-center rounded-lg px-3.5 text-sm font-semibold sm:inline-flex",
                  scrolled ? "text-ink hover:bg-mist" : "text-white hover:bg-white/10")}>Sign in</Link>
                <a href="#contact" className="inline-flex h-9 items-center rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-teal-700">Start a project</a>
              </>
            )}
            <button onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}
              className={clsx("grid size-9 place-items-center rounded-lg md:hidden", scrolled || menu ? "hover:bg-mist" : "hover:bg-white/10")}>
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-rule bg-white px-5 pb-4 pt-2 md:hidden" aria-label="Mobile">
            {NAV.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-3 text-base font-medium text-ink-2 hover:bg-mist">{l}</a>)}
            {!profile && <Link to="/login" className="block rounded-lg px-3 py-3 text-base font-semibold text-brand hover:bg-mist">Sign in</Link>}
          </nav>
        )}
      </header>

      <main id="top">
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden bg-night pb-20 pt-32 text-white sm:pb-28 sm:pt-40">
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]"
            style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(ellipse 70% 60% at 70% 40%,#000 30%,transparent 75%)" }} />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h1 className="max-w-[16ch] text-[40px] font-bold leading-[1.05] tracking-[-.03em] sm:text-[56px] lg:text-[64px]">
                Software that fits the way your business already works.
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg leading-8 text-white/75">
                We build websites, mobile apps and billing tools for shops, growing companies and schools. Then we stay on to keep them running.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#contact" className="inline-flex h-12 items-center rounded-lg bg-teal px-6 text-[15px] font-semibold text-white shadow-[0_8px_24px_-8px_rgba(42,157,143,.7)] hover:bg-[#25897D]">Start a project</a>
                <a href="#services" className="inline-flex h-12 items-center rounded-lg border border-white/20 px-6 text-[15px] font-semibold text-white hover:border-white/40 hover:bg-white/5">See what we build</a>
              </div>
            </div>
            <InvoiceDemo />
          </div>
        </section>

        {/* ---------- Services ---------- */}
        <section id="services" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <h2 className="max-w-[18ch] text-3xl font-bold leading-tight tracking-[-.02em] sm:text-[40px]">One team for everything digital.</h2>
                <p className="mt-4 max-w-[42ch] text-[17px] leading-7 text-ink-2">From the first sketch to the app your customers use every day, the same people design, build and support it.</p>
              </div>
              <ul className="grid border-t border-rule sm:grid-cols-2">
                {SERVICES.map(({ icon: I, title, text, examples }, i) => (
                  <li key={title} className={clsx("border-b border-rule py-7 sm:pr-8", i % 2 === 1 && "sm:border-l sm:pl-8 sm:pr-0")}>
                    <I className="size-6 text-teal" strokeWidth={1.8} />
                    <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                    <p className="mt-1.5 text-[15px] leading-6 text-ink-2">{text}</p>
                    <p className="mt-3 text-[13px] text-ink-3">{examples}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- Products ---------- */}
        <section id="products" className="scroll-mt-16 bg-mist py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-[20ch] text-3xl font-bold leading-tight tracking-[-.02em] sm:text-[40px]">Products we build and own.</h2>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-7 text-ink-2">Alongside client work, we make our own software for problems we see again and again.</p>

            <div className="mt-12 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
              <article className="rounded-2xl bg-white p-7 ring-1 ring-rule sm:p-9">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-coral text-lg font-extrabold text-white">I</span>
                  <h3 className="text-2xl font-bold tracking-tight">Invoicy</h3>
                  <span className="ml-auto rounded-full bg-mustard-50 px-3 py-1 text-xs font-semibold text-mustard-800">In development, early 2027</span>
                </div>
                <p className="mt-5 max-w-[58ch] text-[16px] leading-7 text-ink-2">Quotations and GST invoices for shop owners, freelancers and service businesses. Create a quote, turn it into an invoice, and see what's been paid.</p>
                <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {["Quotations that convert to invoices", "GST-ready tax invoices", "Customer and business details", "Paid and pending at a glance", "Your letterhead on every document", "Share as PDF on WhatsApp"].map((f) => (
                    <li key={f} className="flex gap-2.5 text-[14.5px]"><Check className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.6} />{f}</li>
                  ))}
                </ul>
              </article>

              <article className="flex flex-col rounded-2xl bg-night p-7 text-white sm:p-9">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-lg font-extrabold">S</span>
                  <h3 className="text-2xl font-bold tracking-tight">Studata</h3>
                  <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">Coming later in 2027</span>
                </div>
                <p className="mt-5 text-[16px] leading-7 text-white/75">Student records, attendance and progress for schools, with updates parents can see.</p>
                <ul className="mt-6 grid gap-3">
                  {["Student profiles and attendance", "Academic progress reports", "Parent and teacher messages"].map((f) => (
                    <li key={f} className="flex gap-2.5 text-[14.5px] text-white/90"><Check className="mt-0.5 size-4 shrink-0 text-mustard" strokeWidth={2.6} />{f}</li>
                  ))}
                </ul>
                <a href={`mailto:info@nalimat.com?subject=${encodeURIComponent("Studata early access")}`} className="mt-auto pt-8 text-sm font-semibold text-mustard hover:underline">Ask for early access</a>
              </article>
            </div>
          </div>
        </section>

        {/* ---------- Process ---------- */}
        <section id="process" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="max-w-[22ch] text-3xl font-bold leading-tight tracking-[-.02em] sm:text-[40px]">You always know what's happening next.</h2>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-7 text-ink-2">Every project follows the same five stages. You can watch each one move in your client portal.</p>
            <ol className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="relative md:pt-10">
                  <span aria-hidden className={clsx("absolute left-0 top-[11px] hidden h-px md:block", i < STEPS.length - 1 ? "right-[-24px] bg-rule" : "right-0 bg-transparent")} />
                  <span className={clsx("relative grid size-6 place-items-center rounded-full text-xs font-bold md:absolute md:top-0",
                    i === STEPS.length - 1 ? "bg-teal text-white" : "bg-night text-white")}>{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold md:mt-0">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-ink-2">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Who we work with ---------- */}
        <section className="border-t border-rule py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <h2 className="max-w-[18ch] text-3xl font-bold leading-tight tracking-[-.02em] sm:text-[40px]">Built for businesses of every size.</h2>
              <p className="mt-4 max-w-[44ch] text-[17px] leading-7 text-ink-2">We keep things simple and affordable, and design them to grow with you.</p>
            </div>
            <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {SEGMENTS.map(({ icon: I, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-brand"><I className="size-5" strokeWidth={1.9} /></span>
                  <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-[15px] leading-6 text-ink-2">{text}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="scroll-mt-16 px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-night px-7 py-14 text-white sm:px-14 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.06]"
              style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(ellipse 60% 80% at 100% 100%,#000 20%,transparent 70%)" }} />
            <div className="relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="max-w-[18ch] text-3xl font-bold leading-tight tracking-[-.02em] sm:text-[44px]">Tell us what you want to build.</h2>
                <p className="mt-5 max-w-[50ch] text-[17px] leading-7 text-white/75">Write to us with a few lines about your business. We reply within one working day with next steps and a rough estimate.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                <a href="mailto:info@nalimat.com" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-[15px] font-semibold text-night hover:bg-mist"><Mail className="size-4" />info@nalimat.com</a>
                {!profile && <Link to={signupHref} className="inline-flex h-12 items-center justify-center rounded-lg border border-white/20 px-6 text-[15px] font-semibold hover:border-white/40 hover:bg-white/5">Create a client account</Link>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2.5 text-ink"><LogoMark size={24} /><span className="font-semibold">NALIMAT Technology</span></div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            {NAV.map(([h, l]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}
            <Link to="/login" className="hover:text-ink">Sign in</Link>
          </nav>
          <span>&copy; {new Date().getFullYear()} NALIMAT Technology</span>
        </div>
      </footer>
    </div>
  );
}
