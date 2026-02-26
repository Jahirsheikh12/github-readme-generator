"use client";

import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  GitBranch,
  Github,
  Layers,
  Sparkles,
  Star,
  Terminal,
  WandSparkles,
  Zap,
} from "lucide-react";

import { AuthControls } from "@/components/auth-controls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const highlights = [
  {
    title: "Data-aware generation",
    detail:
      "Build README drafts from live profile data, pinned repos, and contribution context.",
    icon: WandSparkles,
    gradient: "from-amber-500/20 to-orange-600/10",
  },
  {
    title: "Block-level editing",
    detail:
      "Drag, reorder, lock, and regenerate each section without losing your structure.",
    icon: Layers,
    gradient: "from-cyan-500/20 to-blue-600/10",
  },
  {
    title: "Ship in one click",
    detail:
      "Sync directly to your profile repository or create a pull request workflow.",
    icon: CheckCircle2,
    gradient: "from-emerald-500/20 to-green-600/10",
  },
];

const stats = [
  { label: "Sections", value: "7+", icon: Code2 },
  { label: "Templates", value: "5", icon: Terminal },
  { label: "One-click", value: "Sync", icon: Zap },
];

const trustedFeatures = [
  "Quality scoring engine",
  "Version history & rollback",
  "Social sync pack",
  "Asset library",
  "Link verification",
  "Scheduled auto-refresh",
];

export function MarketingLanding() {
  return (
    <main className="premium-grid relative isolate overflow-hidden px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-6xl space-y-16">
        {/* === HERO SECTION === */}
        <section className="relative pt-8 md:pt-16">
          {/* Ambient orbs */}
          <div className="pointer-events-none absolute -left-32 top-0 h-[500px] w-[500px] rounded-full bg-[oklch(0.82_0.12_75_/_0.06)] blur-[100px]" />
          <div className="pointer-events-none absolute -right-32 top-20 h-[400px] w-[400px] rounded-full bg-[oklch(0.65_0.14_265_/_0.06)] blur-[100px]" />

          {/* Nav bar */}
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mb-16 flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                <GitBranch className="size-4 text-primary" />
              </div>
              <span className="section-title text-base tracking-tight">
                README Studio
              </span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="#features"
                className="hidden text-xs text-muted-foreground transition hover:text-foreground md:inline-block"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="hidden text-xs text-muted-foreground transition hover:text-foreground md:inline-block"
              >
                How it works
              </a>
              <AuthControls />
            </div>
          </motion.nav>

          {/* Hero content */}
          <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 backdrop-blur-sm"
              >
                <Sparkles className="size-3.5 text-primary" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  Profile Presence Suite
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7, ease: "easeOut" }}
                className="section-title text-4xl leading-[1.05] tracking-[-0.04em] text-foreground md:text-6xl lg:text-[4.25rem]"
              >
                Craft a profile
                <br />
                <span className="shimmer-text">README that shines.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
                className="max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base"
              >
                Plan your voice, tune content quality, and publish polished
                markdown to GitHub in a single flow. No more staring at a blank
                README.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.45 }}
                className="flex flex-wrap items-center gap-4"
              >
                <AuthControls />
                <a
                  href="#features"
                  className="group inline-flex h-10 items-center gap-2 rounded-lg border border-border/40 bg-card/40 px-4 text-xs font-medium text-muted-foreground backdrop-blur-sm transition-all hover:border-primary/30 hover:text-foreground hover:-translate-y-0.5"
                >
                  Explore features
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </a>
              </motion.div>

              {/* Mini stats */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.45 }}
                className="flex gap-6 pt-2"
              >
                {stats.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.55 + i * 0.08 }}
                      className="flex items-center gap-2"
                    >
                      <div className="flex size-7 items-center justify-center rounded-md bg-muted/50 border border-border/30">
                        <Icon className="size-3.5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground leading-none">{stat.value}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* Hero visual - code preview card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
              className="relative"
            >
              <div className="aurora-border rounded-2xl">
                <div className="overflow-hidden rounded-2xl border border-border/30 bg-card/60 shadow-[0_20px_60px_-20px_oklch(0_0_0_/_0.6)] backdrop-blur-xl">
                  {/* Window chrome */}
                  <div className="flex items-center gap-1.5 border-b border-border/30 px-4 py-3">
                    <div className="size-2.5 rounded-full bg-[oklch(0.65_0.2_25)]" />
                    <div className="size-2.5 rounded-full bg-[oklch(0.82_0.12_75)]" />
                    <div className="size-2.5 rounded-full bg-[oklch(0.7_0.14_145)]" />
                    <span className="ml-3 text-[10px] text-muted-foreground/60 font-mono">
                      README.md
                    </span>
                  </div>
                  {/* Fake markdown content */}
                  <div className="p-5 space-y-4 font-mono text-[11px] leading-relaxed">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <span className="text-primary font-bold"># </span>
                      <span className="text-foreground">Hey, I&apos;m John</span>
                      <span className="ml-1 inline-block animate-pulse text-primary">|</span>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.75 }}
                      className="text-muted-foreground"
                    >
                      Full-stack engineer building tools that
                      <br />
                      make developers more productive.
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.9 }}
                      className="flex gap-2"
                    >
                      {["TypeScript", "React", "Go"].map((lang) => (
                        <span
                          key={lang}
                          className="inline-flex items-center rounded-md border border-primary/20 bg-primary/5 px-2 py-0.5 text-[10px] text-primary"
                        >
                          {lang}
                        </span>
                      ))}
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.05 }}
                    >
                      <span className="text-primary font-bold">## </span>
                      <span className="text-foreground">Featured Projects</span>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2 }}
                      className="rounded-lg border border-border/30 bg-muted/20 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <Star className="size-3 text-primary" />
                        <span className="text-foreground font-medium">awesome-project</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">142 stars</span>
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        A blazing fast CLI for managing dev environments
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.35 }}
                      className="flex items-center gap-3 text-muted-foreground"
                    >
                      <Github className="size-3" />
                      <span className="text-[10px]">github.com/john</span>
                    </motion.div>
                  </div>
                </div>
              </div>
              {/* Floating accent decoration */}
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-4 -right-4 flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-card/80 shadow-lg backdrop-blur-md"
              >
                <Sparkles className="size-5 text-primary" />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* === FEATURES SECTION === */}
        <section id="features" className="space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-3"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Features
            </p>
            <h2 className="section-title text-2xl tracking-tight text-foreground md:text-3xl">
              Everything you need to stand out
            </h2>
            <p className="mx-auto max-w-lg text-sm text-muted-foreground">
              From generation to publishing, every step is covered with
              professional-grade tools.
            </p>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    delay: index * 0.1,
                    duration: 0.5,
                    ease: "easeOut",
                  }}
                >
                  <Card className="group h-full transition-all duration-300 hover:border-primary/25 hover:shadow-[0_0_40px_-15px_oklch(0.82_0.12_75_/_0.15)]">
                    <CardHeader className="space-y-4">
                      <div
                        className={`inline-flex w-fit rounded-lg bg-gradient-to-br ${item.gradient} p-2.5 border border-border/30`}
                      >
                        <Icon className="size-5 text-primary" />
                      </div>
                      <CardTitle className="text-base font-bold tracking-tight">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs leading-relaxed text-muted-foreground md:text-sm">
                        {item.detail}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* === HOW IT WORKS === */}
        <section id="how-it-works" className="space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-3"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              How it works
            </p>
            <h2 className="section-title text-2xl tracking-tight text-foreground md:text-3xl">
              Three steps to a stellar README
            </h2>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Connect GitHub",
                desc: "Sign in with OAuth and we pull your repos, contributions, and profile data.",
              },
              {
                step: "02",
                title: "Customize & Design",
                desc: "Choose a template, tune each section, adjust themes and design tokens.",
              },
              {
                step: "03",
                title: "Publish & Sync",
                desc: "Push directly to your profile repo or open a PR. Set up auto-refresh.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: index * 0.12, duration: 0.5 }}
                className="relative rounded-xl border border-border/30 bg-card/40 p-6 backdrop-blur-sm"
              >
                <span className="section-title text-4xl font-extrabold text-primary/15">
                  {item.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* === CAPABILITIES GRID === */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="spotlight rounded-2xl border border-border/30 bg-card/40 p-8 md:p-12 backdrop-blur-sm"
        >
          <div className="grid gap-8 md:grid-cols-2 items-center">
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Built for pros
              </p>
              <h2 className="section-title text-2xl tracking-tight text-foreground md:text-3xl">
                Professional-grade tooling
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every feature has been designed for developers who care about
                their online presence. From quality scoring to social sync.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {trustedFeatures.map((feature, i) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex items-center gap-2 rounded-lg border border-border/20 bg-muted/20 px-3 py-2.5"
                >
                  <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  <span className="text-xs text-foreground">{feature}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* === CTA SECTION === */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/5 via-card/60 to-card/40 p-10 text-center md:p-16 backdrop-blur-sm"
        >
          <div className="pointer-events-none absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-primary/5 blur-[80px]" />
          <div className="pointer-events-none absolute -right-20 -bottom-20 h-[300px] w-[300px] rounded-full bg-[oklch(0.65_0.14_265_/_0.05)] blur-[80px]" />

          <div className="relative space-y-6">
            <h2 className="section-title text-2xl tracking-tight text-foreground md:text-4xl">
              Ready to level up your profile?
            </h2>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Join developers who use README Studio to present their work with
              clarity and style.
            </p>
            <div className="flex justify-center">
              <AuthControls />
            </div>
          </div>
        </motion.section>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex items-center justify-between border-t border-border/20 pt-6 pb-4 text-[11px] text-muted-foreground/60"
        >
          <div className="flex items-center gap-2">
            <GitBranch className="size-3.5" />
            <span>README Studio</span>
          </div>
          <span>Built for developers, by developers</span>
        </motion.footer>
      </div>
    </main>
  );
}
