"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { personal } from "@/data/personal";
import { SectionHeading } from "./SectionHeading";
import { ScrambleText } from "./ScrambleText";
import { AsciiPortrait } from "./AsciiPortrait";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** The loop: every step from the customer call to the next release. */
const STAGES = [
  { k: "customers", d: "discovery calls with enterprise teams" },
  { k: "product", d: "turns pain points into the roadmap" },
  { k: "development", d: "data pipelines, APIs and automation" },
  { k: "ai agents", d: "skills, tools, integrations" },
  { k: "ux research", d: "runs testing sessions with real users" },
  { k: "product analytics", d: "tracks usage to decide what to build next" },
];

const STACK = [
  "Python", "PyTorch", "TypeScript", "React", "Next.js", "FastAPI", "LLM agents",
  "RAG", "AWS", "Docker", "SQL", "TensorFlow", "HuggingFace", "Prophet",
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
};

/** Steps light up left to right, hold, then repeat. Static and fully lit with reduced motion. */
function Loop() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (!seen || reduced) return;
    let s = -1;
    const id = setInterval(() => {
      s = (s + 1) % (STAGES.length + 4);
      setStep(s);
    }, 450);
    return () => clearInterval(id);
  }, [seen, reduced]);
  const n = STAGES.length;
  const on = reduced || (step >= 0 && step < n + 3);
  const lit = (i: number) => reduced || (on && step >= i);
  const progress = reduced ? 1 : Math.max(0, Math.min(n - 1, step)) / (n - 1);
  return (
    <div ref={ref} className="relative">
      <div className="absolute left-0 right-0 top-[11px] h-px bg-(--border) hidden sm:block" />
      <div
        className="absolute left-0 top-[11px] h-px bg-(--accent) hidden sm:block transition-all duration-500"
        style={{ width: `${progress * 100}%`, opacity: on ? 1 : 0 }}
      />
      <ol className="relative grid grid-cols-2 sm:grid-cols-6 gap-6">
        {STAGES.map((s, i) => (
          <li key={s.k}>
            <div
              className={`size-[23px] border font-mono text-[10px] flex items-center justify-center transition-colors duration-300 ${
                lit(i)
                  ? "border-(--accent) bg-(--accent) text-(--background)"
                  : "border-(--border) bg-(--background) text-(--muted-foreground)"
              }`}
              aria-hidden="true"
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className={`mt-4 font-mono text-sm uppercase tracking-wider transition-colors ${lit(i) ? "text-(--foreground)" : "text-(--muted-foreground)"}`}>
              {s.k}
            </div>
            <div className="mt-1 text-sm text-(--muted-foreground) font-light">{s.d}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StatTile({ value, unit, label, index }: { value: string; unit: string; label: string; index: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className="bg-(--background) p-6 hover:bg-(--card) transition-colors">
      <div className="font-extrabold tracking-tighter text-(--foreground) text-5xl whitespace-nowrap">
        {reduced ? value : seen ? <ScrambleText text={value} animateOnMount delay={index * 120} duration={700} speed={30} /> : " "}
      </div>
      <div className="mt-2 font-mono text-xs tracking-widest uppercase text-(--accent)">{unit}</div>
      <div className="mt-2 text-sm text-(--muted-foreground) font-light leading-relaxed">{label}</div>
    </div>
  );
}

function StackMarquee() {
  return (
    <div
      className="mt-10 overflow-hidden border-y border-(--border) py-3 font-mono text-xs uppercase tracking-widest text-(--muted-foreground) [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
      aria-label={`Tech stack: ${STACK.join(", ")}`}
    >
      <div className="flex gap-10 w-max animate-marquee motion-reduce:animate-none" aria-hidden="true">
        {[...STACK, ...STACK].map((s, i) => (
          <span key={i}>
            {s} <span className="text-(--accent)">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <SectionHeading title="About Me." />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="lg:col-span-7">
            <h3 className="text-4xl sm:text-6xl font-extrabold tracking-tighter text-(--foreground) leading-[1.05]">
              Most teams need six people for this.
              <br />
              <span className="text-(--muted-foreground)">I do the whole loop.</span>
            </h3>
            <p className="mt-8 text-lg text-(--muted-foreground) leading-relaxed font-light">{personal.bio}</p>
          </motion.div>

          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.2 }} className="lg:col-span-5 flex lg:justify-end">
            <div className="relative border border-(--border) p-4 inline-block max-w-full">
              <span className="absolute -top-2.5 left-3 bg-(--background) px-2 font-mono text-[10px] uppercase tracking-widest text-(--muted-foreground)">
                gaurav.jpeg → ascii
              </span>
              <AsciiPortrait cols={200} width={372} />
            </div>
          </motion.div>
        </div>

        <div className="mt-16">
          <Loop />
        </div>

        <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-px bg-(--border) border border-(--border)">
          {personal.stats.map((s, i) => (
            <StatTile key={s.unit} value={s.value} unit={s.unit} label={s.label} index={i} />
          ))}
        </div>

        <StackMarquee />
      </div>
    </section>
  );
}
