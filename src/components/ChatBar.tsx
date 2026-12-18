"use client";

/* Floating "ASK" bar docked at the bottom of the page. Asking a question opens
   a full-page answer view where each answer is laid out like an Experience
   entry: hairline index row, big outlined number that fills in when the answer
   lands, question as the heading. */

import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft } from "lucide-react";
import { sendChatMessage } from "@/lib/chatApi";
import { escapeHtml } from "@/lib/escapeHtml";
import { ChatGeneratingIndicator } from "./ChatGeneratingIndicator";

type Msg = { q: string; html: string | null; ms?: number };

const SUGGEST = [
  "Who is Gaurav and what does he do?",
  "What has Gaurav built at EverCurrent?",
  "Show me Gaurav's AI projects",
  "How can I get in touch with Gaurav?",
];

const MICRO = "font-mono text-[10px] uppercase tracking-[0.2em]";
const CELLS = "grid grid-cols-[3.5rem_1fr_3.5rem]";
const INPUT =
  "min-w-0 bg-transparent px-4 py-3.5 text-[15px] text-(--foreground) caret-(--accent) placeholder:text-(--muted-foreground) outline-none";
const PROSE =
  "max-w-none [&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc [&_li]:mb-2 [&_li]:pl-1 " +
  "[&_strong]:font-semibold [&_strong]:text-(--foreground) [&_a]:text-(--accent) [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-(--accent)/40 hover:[&_a]:decoration-(--accent)";
const COL = "mx-auto max-w-6xl px-6 lg:px-8";

const nn = (i: number) => String(i + 1).padStart(2, "0");
const secs = (ms?: number) => (ms == null ? "…" : `${(ms / 1000).toFixed(1)}s`);

/** Hairline row like the Experience entry header: "01 ──── 1 YR". */
function IndexRow({ left, right }: { left: string; right: string }) {
  return (
    <div className={`flex items-center gap-4 ${MICRO}`}>
      <span className="text-(--accent)">{left}</span>
      <span className="h-px flex-1 bg-(--border)" />
      <span className="text-(--muted-foreground)">{right}</span>
    </div>
  );
}

/** Big outlined index that fills in once the answer lands, like the Experience years. */
function OutlineIndex({ i, done }: { i: number; done: boolean }) {
  return (
    <span
      className={`block text-[4.5rem] sm:text-[6rem] font-extrabold leading-[0.85] tracking-[-0.05em] transition-[color] duration-1000 ${
        done ? "text-(--accent)" : "text-transparent"
      }`}
      style={{ WebkitTextStroke: "1.5px var(--accent)" }}
    >
      {nn(i)}
    </span>
  );
}

function Expand({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="overflow-hidden border-b border-(--border)"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SubmitCell({ active }: { active: boolean }) {
  return (
    <button
      type="submit"
      aria-label="Ask"
      className={`grid place-items-center border-l border-(--border) transition-colors ${
        active ? "text-(--accent)" : "text-(--muted-foreground)/50"
      }`}
    >
      <CornerDownLeft className="h-4 w-4" />
    </button>
  );
}

/* ---------- the docked bar: a table row, cells split by hairlines ---------- */

function Bar({
  value,
  setValue,
  submit,
  inputRef,
}: {
  value: string;
  setValue: (s: string) => void;
  submit: (q?: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <div className="pointer-events-auto w-full max-w-2xl border border-(--border) bg-(--background) shadow-[0_10px_40px_-12px_rgb(0_0_0/0.35)]">
        <Expand show={focus && !value}>
          {SUGGEST.map((q, i) => (
            <button
              key={q}
              onMouseDown={(e) => {
                e.preventDefault(); // fire before the input blurs
                submit(q);
              }}
              className={`group ${CELLS} w-full border-b border-(--border)/60 text-left last:border-b-0 hover:bg-(--muted)/30`}
            >
              <span className={`border-r border-(--border)/60 py-2.5 text-center ${MICRO} text-(--accent)`}>{nn(i)}</span>
              <span className="px-4 py-2.5 text-sm text-(--muted-foreground) group-hover:text-(--foreground)">{q}</span>
              <span className="grid place-items-center border-l border-(--border)/60 text-(--muted-foreground) opacity-0 group-hover:opacity-100">
                <CornerDownLeft className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </Expand>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className={CELLS}
        >
          <span className={`grid place-items-center border-r border-(--border) ${MICRO} text-(--accent)`}>Ask</span>
          <input
            ref={inputRef}
            value={value}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Anything about my work, projects or background"
            aria-label="Ask a question about Gaurav"
            className={INPUT}
          />
          <SubmitCell active={!!value} />
        </form>
      </div>
    </div>
  );
}

/* ---------- full-page answer view ---------- */

function AnswerPage({ msgs, close, ask }: { msgs: Msg[]; close: () => void; ask: (q: string) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const busy = msgs.some((m) => m.html === null);
  const [s, setS] = useState("");

  // when a new question is added, bring its section to the top (not the end,
  // or a long answer pushes the question out of view)
  useEffect(() => {
    if (msgs.length < 2) return;
    const sections = list.current?.querySelectorAll("section");
    sections?.[sections.length - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [msgs.length]);

  // Answers link to this site's sections (e.g. https://host/#experience).
  // Those should close the answer view and scroll the page, not open a new tab.
  function onAnswerClick(e: MouseEvent<HTMLDivElement>) {
    const a = (e.target as HTMLElement).closest("a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, window.location.href);
    const id = url.hash.slice(1);
    const target = url.pathname === "/" && id ? document.getElementById(id) : null;
    if (target) {
      e.preventDefault();
      close();
      // wait for the answer view to fade out before scrolling
      setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    } else if (url.host === window.location.host) {
      e.preventDefault();
      window.location.assign(url.href);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label="Answers from GauravGPT"
      className="fixed inset-0 z-[60] flex flex-col bg-(--background)"
    >
      <div className="border-b border-(--border)">
        <div className={`${COL} flex items-center justify-between py-4`}>
          <button onClick={close} className={`${MICRO} text-(--muted-foreground) hover:text-(--foreground)`}>
            ← Back to page
          </button>
          <span className={`${MICRO} text-(--muted-foreground)`}>GauravGPT · esc</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div ref={list} className={COL}>
          {msgs.map((m, i) => (
            <section key={i} className="border-b border-(--border) py-14 last-of-type:border-b-0">
              <IndexRow left={`Q.${nn(i)}`} right={m.html === null ? "thinking" : secs(m.ms)} />
              <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
                <OutlineIndex i={i} done={m.html !== null} />
                <div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.08] text-(--foreground)">{m.q}</h2>
                  <div className="mt-6 max-w-2xl">
                    {m.html === null ? (
                      <ChatGeneratingIndicator />
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        onClick={onAnswerClick}
                        className={`${PROSE} text-[17px] leading-8 text-(--muted-foreground)`}
                        dangerouslySetInnerHTML={{ __html: m.html }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </section>
          ))}
          <div className="h-8" />
        </div>
      </div>

      <div className={`${COL} w-full pb-[max(1.5rem,env(safe-area-inset-bottom))]`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (s.trim() && !busy) ask(s.trim());
            setS("");
          }}
          className={`${CELLS} border border-(--border)`}
        >
          <span className={`grid place-items-center border-r border-(--border) ${MICRO} text-(--accent)`}>Ask</span>
          <input
            autoFocus
            value={s}
            onChange={(e) => setS(e.target.value)}
            placeholder="Ask a follow-up"
            aria-label="Ask a follow-up question"
            className={INPUT}
          />
          <SubmitCell active={!!s} />
        </form>
      </div>
    </motion.div>
  );
}

/* ---------- public component ---------- */

export function ChatBar() {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K or / focuses the bar; Esc closes the answer view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA";
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(false);
        inputRef.current?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // keep the page behind the answer view from scrolling
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  async function ask(q: string) {
    setOpen(true);
    let idx = 0;
    setMsgs((m) => ((idx = m.length), [...m, { q, html: null }]));
    const t0 = performance.now();
    let html: string;
    try {
      html = (await sendChatMessage(q)).response;
    } catch (err) {
      html = `<p><strong>Could not get a reply.</strong></p><p>${escapeHtml(err instanceof Error ? err.message : "Try again.")}</p>`;
    }
    const ms = performance.now() - t0;
    setMsgs((m) => m.map((x, i) => (i === idx ? { ...x, html, ms } : x)));
  }

  function submit(q?: string) {
    const text = (q ?? value).trim();
    if (!text) return;
    setValue("");
    inputRef.current?.blur();
    ask(text);
  }

  return (
    <>
      <Bar value={value} setValue={setValue} submit={submit} inputRef={inputRef} />
      <AnimatePresence>{open && <AnswerPage msgs={msgs} close={() => setOpen(false)} ask={ask} />}</AnimatePresence>
    </>
  );
}
