"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { projects, projectCategories, type Project } from "@/data/projects";
import { SectionHeading } from "./SectionHeading";
import { GlyphArt, GLYPH_CAPTIONS } from "./GlyphArt";
import { ScrambleText } from "./ScrambleText";

const pad = (n: number) => String(n).padStart(2, "0");

function FeaturedCard({ project, index, wide }: { project: Project; index: number; wide: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className={wide ? "md:col-span-2" : ""}
    >
      <Link
        href={`/projects/${project.slug}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="group flex flex-col h-full rounded-xl overflow-hidden border border-(--border)/60
          bg-(--muted)/15 hover:border-(--muted-foreground)/40 transition-colors duration-300"
      >
        <div className="relative h-60 border-b border-(--border)/60 bg-(--background)/60">
          {project.art && <GlyphArt motif={project.art} active={hovered} />}
          <span className="absolute top-3 left-4 font-mono text-[11px] tracking-widest text-(--muted-foreground)">
            {pad(index + 1)}
          </span>
          {project.art && (
            <span className="absolute bottom-3 right-3 px-1.5 py-0.5 rounded bg-(--background) font-mono text-[11px] text-(--muted-foreground)">
              {GLYPH_CAPTIONS[project.art]}
            </span>
          )}
          <ArrowUpRight
            className="absolute top-3 right-3 w-4 h-4 text-(--muted-foreground) opacity-0 -translate-x-1 translate-y-1
              group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
          />
        </div>
        <div className="flex flex-col flex-1 p-6">
          <h3 className="font-bold text-xl tracking-tight text-(--foreground)">{project.shortTitle}</h3>
          <p className="mt-2 text-sm text-(--muted-foreground) font-light leading-relaxed line-clamp-2">
            {project.shortDescription}
          </p>
          <p className="mt-auto pt-5 font-mono text-xs text-(--muted-foreground)/80 truncate">
            {project.keywords.slice(0, 4).join("  ·  ")}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

function IndexRow({ project, index }: { project: Project; index: number }) {
  const [hoverKey, setHoverKey] = useState(0);

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="border-b border-(--border)/60"
    >
      <Link
        href={`/projects/${project.slug}`}
        onMouseEnter={() => setHoverKey((k) => k + 1)}
        className="group grid grid-cols-[2.5rem_1fr_auto] md:grid-cols-[3rem_16rem_1fr_auto] items-baseline gap-x-4 py-5 px-2 -mx-2
          rounded-md hover:bg-(--muted)/25 transition-colors duration-300"
      >
        <span className="font-mono text-xs text-(--muted-foreground)">
          {hoverKey === 0 ? pad(index + 1) : <ScrambleText key={hoverKey} text={pad(index + 1)} animateOnMount speed={35} />}
        </span>
        <span className="font-semibold text-(--foreground) tracking-tight">{project.shortTitle}</span>
        <span className="hidden md:block text-sm text-(--muted-foreground) font-light truncate">
          {project.shortDescription}
        </span>
        <ArrowUpRight
          className="w-4 h-4 self-center text-(--muted-foreground) group-hover:text-(--foreground)
            group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
        />
        <span className="col-start-2 md:col-start-3 mt-1 font-mono text-[11px] text-(--muted-foreground)/70 truncate">
          {project.keywords.slice(0, 3).join("  ·  ")}
        </span>
      </Link>
    </motion.li>
  );
}

export function ProjectGrid() {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered =
    activeCategory === "all"
      ? projects
      : projects.filter((p) => p.category.includes(activeCategory));
  const featured = filtered.filter((p) => p.featured && p.art);
  const rest = filtered.filter((p) => !(p.featured && p.art));
  const countFor = (id: string) =>
    id === "all" ? projects.length : projects.filter((p) => p.category.includes(id)).length;

  return (
    <section id="projects" className="py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <SectionHeading
          title="Projects."
          subtitle="Building intelligent systems is more than just a profession — it's my passion."
        />

        {/* Filters — bracketed like the Chat / Classic switch */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap gap-x-6 gap-y-2 mb-10 font-mono text-xs uppercase tracking-widest"
        >
          {projectCategories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={active}
                className={`transition-colors duration-200 ${
                  active ? "text-(--foreground)" : "text-(--muted-foreground) hover:text-(--foreground)"
                }`}
              >
                {active ? "[ " : ""}
                {cat.label}
                <span className="text-(--muted-foreground)/60"> {countFor(cat.id)}</span>
                {active ? " ]" : ""}
              </button>
            );
          })}
        </motion.div>

        {featured.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-5 ${
              featured.length >= 3 ? "md:grid-cols-2 lg:grid-cols-4" : featured.length === 2 ? "md:grid-cols-2" : ""
            }`}
          >
            {featured.map((project, i) => (
              <FeaturedCard
                key={`${activeCategory}-${project.slug}`}
                project={project}
                index={i}
                wide={i === 0 && featured.length >= 3}
              />
            ))}
          </div>
        )}

        {rest.length > 0 && (
          <ul className={`${featured.length > 0 ? "mt-14" : ""} border-t border-(--border)/60`}>
            {rest.map((project, i) => (
              <IndexRow
                key={`${activeCategory}-${project.slug}`}
                project={project}
                index={featured.length + i}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
