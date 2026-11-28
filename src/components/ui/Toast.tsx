import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, Info, XCircle, X } from "lucide-react";

type Kind = "success" | "info" | "error";
interface Toast { id: number; title: string; body?: string; kind: Kind }
type Push = (title: string, body?: string, kind?: Kind) => void;

const Ctx = createContext<Push>(() => {});
export const useToast = () => useContext(Ctx);

const icons = {
  success: <CheckCircle2 className="size-5 text-teal" />,
  info: <Info className="size-5 text-brand" />,
  error: <XCircle className="size-5 text-[#C9372C]" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const close = (id: number) => setList((l) => l.filter((t) => t.id !== id));
  const push = useCallback<Push>((title, body, kind = "success") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, title, body, kind }]);
    setTimeout(() => close(id), kind === "error" ? 6000 : 3800);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} role="status" className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-line bg-white p-3 pl-4 shadow-lift animate-in sm:w-[360px]">
            <span className="mt-0.5">{icons[t.kind]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{t.title}</p>
              {t.body && <p className="text-[13px] leading-5 text-ink-2">{t.body}</p>}
            </div>
            <button onClick={() => close(t.id)} className="grid size-7 place-items-center rounded-full text-ink-3 hover:bg-cream-300" aria-label="Dismiss"><X className="size-4" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
