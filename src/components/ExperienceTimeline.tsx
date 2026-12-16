"use client";

import { motion, AnimatePresence, useInView, useReducedMotion, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { experiences, type Experience, type Highlight } from "@/data/experience";
import { SectionHeading } from "./SectionHeading";
import { basePath } from "@/lib/utils";

/* ---------- date helpers ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const isNow = (s: string) => /present|current/i.test(s);

function monthIndex(s: string) {
  if (isNow(s)) {
    const d = new Date();
    return d.getFullYear() * 12 + d.getMonth();
  }
  const [m, y] = s.split(" ");
  return Number(y) * 12 + MONTHS.indexOf(m);
}

function duration(exp: Experience) {
  const total = monthIndex(exp.endDate) - monthIndex(exp.startDate) + 1;
  const y = Math.floor(total / 12);
  const m = total % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

const year = (s: string) => s.split(" ")[1];
const month = (s: string) => s.split(" ")[0];

/* ---------- pieces ---------- */

/** Bolds figures like 15+, <10%, 50,000+, 90%, 1st inside a sentence. */
function ImpactText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(<?\d[\d,]*(?:\+|%|st)?)/g).map((s, k) =>
        /^<?\d/.test(s) ? (
          <strong key={k} className="font-semibold text-(--foreground)">
            {s}
          </strong>
        ) : (
          <span key={k}>{s}</span>
        ),
      )}
    </>
  );
}

const YEAR = "font-extrabold tracking-[-0.05em] leading-[0.85] text-[4.5rem] sm:text-[5.5rem] md:text-[7rem]";
const STROKE = { WebkitTextStroke: "1.5px var(--accent)" } as const;

function DateLabel({ k, v }: { k: string; v: string }) {
  return (
    <div className="w-14 shrink-0 pb-[0.6em] font-mono text-[10px] uppercase tracking-[0.2em] leading-tight text-(--muted-foreground)">
      {k}
      <br />
      <span className="text-[13px] font-semibold tracking-wider text-(--foreground)">{v}</span>
    </div>
  );
}

function Pulse({ className = "" }: { className?: string }) {
  return (
    <span className={`relative flex ${className}`}>
      <span className="absolute inset-0 rounded-full bg-(--accent) opacity-60 animate-ping motion-reduce:animate-none" />
      <span className="relative h-full w-full rounded-full bg-(--accent)" />
    </span>
  );
}

function DateStack({ exp, filled }: { exp: Experience; filled: boolean }) {
  const current = isNow(exp.endDate);
  return (
    <div aria-label={`${exp.startDate} to ${current ? "present" : exp.endDate}`} role="img">
      <div className="flex items-end gap-4">
        <DateLabel k="to" v={current ? "" : month(exp.endDate)} />
        {current ? (
          <span className={`${YEAR} inline-flex items-center gap-3 text-(--accent)`}>
            now
            <Pulse className="h-[0.16em] w-[0.16em]" />
          </span>
        ) : (
          <span
            className={`${YEAR} transition-[color] duration-1000`}
            style={{ ...STROKE, color: filled ? "var(--accent)" : "transparent" }}
          >
            {year(exp.endDate)}
          </span>
        )}
      </div>
      <div className="ml-[4.5rem] my-3 h-10 w-px bg-gradient-to-b from-(--accent) to-transparent" />
      <div className="flex items-end gap-4">
        <DateLabel k="from" v={month(exp.startDate)} />
        <span className={`${YEAR} text-transparent`} style={STROKE}>
          {year(exp.startDate)}
        </span>
      </div>
    </div>
  );
}

/** Slot for bullets without a figure: a short outcome in the same label type as the metrics. */
function Outcome({ text }: { text?: string }) {
  if (!text) return <span aria-hidden />;
  return (
    <span className="mt-1 sm:mt-2 flex items-start gap-1.5 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] leading-snug text-(--accent)">
      <span aria-hidden>↳</span>
      {text}
    </span>
  );
}

/** Counts the number inside a metric ("30 hrs", "−20%", "50K+") up from 0 when it scrolls into view. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)([\d,]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : 0;
  const ok = !!m;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!ok || !seen || reduce) return;
    const c = animate(0, target, { duration: 1.4, ease: [0.23, 1, 0.32, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [seen, reduce, target, ok]);
  if (!m) return <span ref={ref}>{value}</span>;
  const shown = reduce ? target : n;
  return (
    <span ref={ref} aria-label={value}>
      {m[1]}
      {m[2].includes(",") ? shown.toLocaleString("en-US") : shown}
      {m[3]}
    </span>
  );
}

/** Metric in the same outlined type as the years; fills blue once seen. */
function OutlineMetric({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });
  return (
    <span
      ref={ref}
      className={`whitespace-nowrap text-[1.75rem] sm:text-[2.6rem] font-extrabold tracking-[-0.04em] leading-[0.9] transition-[color] duration-1000 delay-300 ${
        seen ? "text-(--accent)" : "text-transparent"
      }`}
      style={{ WebkitTextStroke: "1.2px var(--accent)" }}
    >
      <CountUp value={value} />
    </span>
  );
}

const SENTENCE = "text-[15px] leading-relaxed text-(--muted-foreground) group-hover:text-(--foreground) transition-colors";

function Head({ h }: { h: Highlight }) {
  return (
    <span className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8.5rem_1fr] items-start gap-3 sm:gap-4">
      {h.metric ? (
        <span className="flex flex-col">
          <OutlineMetric value={h.metric.value} />
          <span className="mt-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] leading-snug text-(--muted-foreground)">
            {h.metric.label}
          </span>
        </span>
      ) : (
        <Outcome text={h.outcome} />
      )}
      <span className={`${SENTENCE} sm:pt-1.5`}>
        <ImpactText text={h.text} />
      </span>
    </span>
  );
}

function Highlights({ items }: { items: Highlight[] }) {
  const [open, setOpen] = useState<number | null>(null);
    return (
    <>
      <ul className="mt-6 max-w-2xl divide-y divide-(--border)/50 border-y border-(--border)/50">
        {items.map((h, k) => {
          const on = open === k;
          return (
            <li key={h.text}>
              <button
                onClick={() => setOpen(on ? null : k)}
                aria-expanded={on}
                className="group flex w-full items-start gap-4 py-4 text-left"
              >
                <span className="flex-1">
                  <Head h={h} />
                </span>
                <span
                  aria-hidden
                  className={`mt-0.5 font-mono text-sm text-(--accent) transition-transform duration-300 ${
                    on ? "rotate-45" : "opacity-50 group-hover:opacity-100"
                  }`}
                >
                  +
                </span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <div className={`pb-6 pt-1 space-y-4 pl-[7.25rem] sm:pl-[9.5rem]`}>
                      {h.image && (
                        <img src={basePath(h.image)} alt="" className="w-full rounded-xl border border-(--border)/60" />
                      )}
                      <dl className="space-y-3">
                        {(
                          [
                            ["Problem", h.problem],
                            ["What I built", h.built],
                            ["Result", h.result],
                          ] as const
                        ).map(([k2, v]) => (
                          <div key={k2} className="grid sm:grid-cols-[7.5rem_1fr] gap-1 sm:gap-4">
                            <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-(--accent) sm:pt-1">{k2}</dt>
                            <dd className={`text-sm leading-relaxed ${k2 === "Result" ? "text-(--foreground)" : "text-(--muted-foreground)"}`}>
                              {v}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ExperienceEntry({ exp, index }: { exp: Experience; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { margin: "-30% 0px -30% 0px", once: true });
  const white = exp.id === "evercurrent";
  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      className="pb-24 last:pb-0"
    >
      <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-(--muted-foreground)">
        <span className="text-(--accent)">{String(index + 1).padStart(2, "0")}</span>
        <span className="h-px flex-1 bg-(--border)" />
        <span>{duration(exp)}</span>
      </div>

      <div className="mt-10 grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 md:gap-12">
        <DateStack exp={exp} filled={seen} />

        <div>
          <h3 className="text-4xl md:text-[3.25rem] font-extrabold tracking-[-0.04em] leading-[1.02] text-(--foreground)">
            {exp.role}
          </h3>
          <p className="mt-3 flex items-center gap-2.5 text-base">
            <span
              className={`h-[22px] w-[22px] shrink-0 overflow-hidden rounded-md border border-(--border)/60 inline-flex items-center justify-center ${white ? "bg-white p-[3px]" : ""}`}
            >
              <img src={basePath(exp.logo)} alt="" className={`h-full w-full ${white ? "object-contain" : "object-cover"}`} />
            </span>
            <span className="text-(--foreground)">{exp.company}</span>
            {isNow(exp.endDate) && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-(--accent)/40 bg-(--accent)/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-(--accent)">
                <Pulse className="h-1.5 w-1.5" />
                now
              </span>
            )}
          </p>

          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-(--foreground)/85">{exp.summary}</p>

          <Highlights items={exp.highlights} />

          <div className="mt-6 flex flex-wrap gap-1.5">
            {exp.tags.map((t) => (
              <span key={t} className="rounded-full bg-(--accent)/10 px-2.5 py-0.5 font-mono text-[11px] text-(--accent)">
                {t}
              </span>
            ))}
          </div>

        </div>
      </div>
    </motion.article>
  );
}

export function ExperienceTimeline() {
  return (
    <section id="experience" className="py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <SectionHeading title="Experience." />
        <div>
          {experiences.map((exp, i) => (
            <ExperienceEntry key={exp.id} exp={exp} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
