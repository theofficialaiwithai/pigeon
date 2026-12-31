"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { LIMITS, wordCount } from "@/lead-magnet/lib/limits";
import { SAMPLE } from "@/lead-magnet/lib/sample";
import type { TeaserResult } from "@/lead-magnet/lib/types";

type Status = "idle" | "loading" | "done" | "error";

const fieldClass =
  "w-full rounded-xl border border-pigeon-warm-rule bg-white px-4 py-3 text-[15px] text-pigeon-ink placeholder:text-pigeon-ink-faint focus:border-pigeon-sienna focus:outline-none focus:ring-2 focus:ring-pigeon-sienna/20";


const STEPS = ["Reading your emails", "Hearing your voice", "Drafting your teaser", "Ready to send"];
const PICKUPS = ["How you open", "Your sentence rhythm", "How you ask for the reply", "How you sign off"];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return reduced;
}

function Caret() {
  return <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-pigeon-sienna" />;
}

function StepTracker({ stage }: { stage: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label="Progress">
      {STEPS.map((label, i) => {
        const done = i < stage || stage === 3;
        const active = i === stage && stage < 3;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300 ${
              done
                ? "border-pigeon-sage/30 bg-pigeon-sage-lt text-pigeon-sage"
                : active
                  ? "border-pigeon-sienna/40 bg-pigeon-sienna-lt text-pigeon-sienna"
                  : "border-pigeon-warm-rule bg-white text-pigeon-ink-faint"
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                done ? "bg-pigeon-sage text-white" : active ? "bg-pigeon-sienna text-white" : "bg-pigeon-parchment"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

function BrainPanel({ stage, words, emailCount, traits }: { stage: number; words: number; emailCount: number; traits: TeaserResult["voiceTraits"] | null }) {
  return (
    <aside className="rounded-2xl border border-pigeon-warm-rule bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pigeon-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 4L3 11L10 14M20 4L13 21L10 14M20 4L10 14" stroke="#C85C2A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <p className="font-heading text-lg leading-tight text-pigeon-ink">Pigeon</p>
          <p className="text-xs text-pigeon-ink-faint">Listening to you</p>
        </div>
      </div>

      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.08em] text-pigeon-ink-faint">
        {traits ? "Your voice snapshot" : "What Pigeon picks up"}
      </p>

      {traits ? (
        <ul className="mt-3 space-y-4">
          {traits.map((t, i) => (
            <li key={t.label} className="try-fade-in" style={{ animationDelay: `${i * 250}ms` }}>
              <span className="inline-block rounded-full bg-pigeon-sage-lt px-2.5 py-0.5 text-xs font-semibold text-pigeon-sage">{t.label}</span>
              {t.evidence && <p className="mt-1.5 text-sm italic leading-snug text-pigeon-ink-muted">&ldquo;{t.evidence}&rdquo;</p>}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-3 space-y-2.5">
          <li className="rounded-lg bg-pigeon-parchment px-3 py-2 text-sm text-pigeon-ink-muted">
            {emailCount} {emailCount === 1 ? "email" : "emails"} · {words} words
          </li>
          {PICKUPS.map((label, i) => {
            const done = stage > 1 || (stage === 1 && i < 2);
            const active = stage === 1 && i === 2;
            return (
              <li key={label} className="flex items-center gap-2.5 px-1 text-sm">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    done ? "bg-pigeon-sage text-white" : active ? "border-2 border-pigeon-sienna border-t-transparent animate-spin" : "border border-pigeon-warm-rule"
                  }`}
                >
                  {done ? "✓" : ""}
                </span>
                <span className={done || active ? "text-pigeon-ink" : "text-pigeon-ink-faint"}>{label}</span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-5 border-t border-pigeon-warm-rule pt-4 text-xs leading-relaxed text-pigeon-ink-faint">
        Pulled from the emails you pasted. Pigeon uses five to build your full profile.
      </p>
    </aside>
  );
}

function BroadcastWindow({
  subject,
  preview,
  paragraphs,
  typing,
  empty,
  label,
}: {
  subject: string;
  preview: string;
  paragraphs: string[];
  typing: "subject" | "preview" | number | null;
  empty: boolean;
  label: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-pigeon-warm-rule bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-pigeon-warm-rule bg-pigeon-parchment px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-pigeon-warm-rule" />
          <i className="h-2.5 w-2.5 rounded-full bg-pigeon-warm-rule" />
          <i className="h-2.5 w-2.5 rounded-full bg-pigeon-warm-rule" />
        </span>
        <span className="mx-auto truncate rounded-md bg-white px-3 py-1 text-[11px] text-pigeon-ink-muted">🔒 Kajabi · Email broadcast · {label}</span>
        <span className="w-9" />
      </div>

      <div className="min-h-[440px] p-5 md:p-7">
        {empty ? (
          <div className="flex h-[380px] items-center justify-center text-sm text-pigeon-ink-faint">Your email opens here once Pigeon has heard you</div>
        ) : (
          <>
            <dl className="space-y-2 border-b border-pigeon-warm-rule pb-4 text-sm">
              <div className="flex gap-3"><dt className="w-16 shrink-0 text-pigeon-ink-faint">From</dt><dd className="text-pigeon-ink">You</dd></div>
              <div className="flex gap-3"><dt className="w-16 shrink-0 text-pigeon-ink-faint">To</dt><dd className="text-pigeon-ink">Your list</dd></div>
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 text-pigeon-ink-faint">Subject</dt>
                <dd className="font-semibold text-pigeon-ink">{subject}{typing === "subject" && <Caret />}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-16 shrink-0 text-pigeon-ink-faint">Preview</dt>
                <dd className="text-pigeon-ink-muted">{preview}{typing === "preview" && <Caret />}</dd>
              </div>
            </dl>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-pigeon-ink">
              {paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}{typing === i && <Caret />}</p>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-pigeon-warm-rule bg-pigeon-cream px-4 py-3">
        <p className="text-xs text-pigeon-ink-faint">Preview only. Nothing is sent.</p>
        <button type="button" disabled className="cursor-not-allowed rounded-lg bg-pigeon-ink/30 px-4 py-1.5 text-xs font-semibold text-white">
          Send broadcast
        </button>
      </div>
    </div>
  );
}

export function TryClient() {
  const [emails, setEmails] = useState<string[]>([""]);
  const [programName, setProgramName] = useState("");
  const [transformation, setTransformation] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TeaserResult | null>(null);
  const [showGeneric, setShowGeneric] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const reduced = useReducedMotion();

  // Stage 0 -> 1 -> 2 advance on timers while the request is in flight.
  useEffect(() => {
    if (status !== "loading") return;
    const t1 = setTimeout(() => setStage((s) => Math.max(s, 1)), 3500);
    const t2 = setTimeout(() => setStage((s) => Math.max(s, 2)), 9000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [status]);

  // Once the result is in, type it into the broadcast window.
  useEffect(() => {
    if (status !== "done" || !result || typingDone) return;
    const total = [result.teaser.subject, result.teaser.preview, ...result.teaser.paragraphs].reduce((n, x) => n + x.length, 0);
    if (reduced || typedCount >= total) {
      setTypingDone(true);
      setStage(3);
      return;
    }
    const id = setTimeout(() => setTypedCount((c) => c + 2), 16);
    return () => clearTimeout(id);
  }, [status, result, typedCount, typingDone, reduced]);

  const filled = emails.filter((e) => e.trim());
  const ready =
    filled.length >= 1 &&
    filled.every((e) => wordCount(e) >= LIMITS.minWordsPerEmail) &&
    programName.trim().length >= LIMITS.minProgramName &&
    transformation.trim().length >= LIMITS.minTransformation;

  function useSample() {
    setEmails([...SAMPLE.emails]);
    setProgramName(SAMPLE.programName);
    setTransformation(SAMPLE.transformation);
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setStatus("loading");
    setError(null);
    setResult(null);
    setStage(0);
    setTypedCount(0);
    setTypingDone(false);
    setShowGeneric(false);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    try {
      const res = await fetch("/api/try", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ emails: filled, programName, transformation, website }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setResult(data as TeaserResult);
      setStage(2);
      setStatus("done");
    } catch {
      setError("Couldn't reach Pigeon. Check your connection and try again.");
      setStatus("error");
    }
  }

  async function copy(subject: string, paragraphs: string[]) {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${paragraphs.join("\n\n")}`);
      toast.success("Copied");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  }

  const running = status === "loading" || (status === "done" && result !== null);
  if (running) {
    const mine = result?.teaser;
    const segs = mine ? [mine.subject, mine.preview, ...mine.paragraphs] : [];
    const showFull = !mine || showGeneric || typingDone;
    let left = typedCount;
    const shown = segs.map((seg) => {
      const n = showFull ? seg.length : Math.max(0, Math.min(seg.length, left));
      left -= seg.length;
      return seg.slice(0, n);
    });
    let typingAt: "subject" | "preview" | number | null = null;
    if (mine && !showFull) {
      let rem = typedCount;
      for (let i = 0; i < segs.length; i++) {
        if (rem < segs[i].length || i === segs.length - 1) {
          typingAt = i === 0 ? "subject" : i === 1 ? "preview" : i - 2;
          break;
        }
        rem -= segs[i].length;
      }
    }
    const view = showGeneric && result
      ? { subject: result.generic.subject, preview: "", paragraphs: result.generic.paragraphs }
      : { subject: shown[0] ?? "", preview: shown[1] ?? "", paragraphs: shown.slice(2).filter((p) => showFull || p.length > 0) };

    return (
      <div ref={resultRef} className="mt-10 scroll-mt-6 space-y-6">
        <StepTracker stage={stage} />

        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          <BrainPanel
            stage={stage}
            words={filled.reduce((n, e) => n + wordCount(e), 0)}
            emailCount={filled.length}
            traits={result && stage >= 2 ? result.voiceTraits : null}
          />

          <div className="space-y-4">
            {stage === 3 && result && (
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex rounded-full border border-pigeon-warm-rule bg-white p-1 text-sm font-semibold" role="tablist" aria-label="Version">
                  <button
                    role="tab"
                    aria-selected={!showGeneric}
                    onClick={() => setShowGeneric(false)}
                    className={`rounded-full px-4 py-1.5 transition-colors ${!showGeneric ? "bg-pigeon-ink text-white" : "text-pigeon-ink-muted hover:text-pigeon-ink"}`}
                  >
                    In your voice
                  </button>
                  <button
                    role="tab"
                    aria-selected={showGeneric}
                    onClick={() => setShowGeneric(true)}
                    className={`rounded-full px-4 py-1.5 transition-colors ${showGeneric ? "bg-pigeon-ink text-white" : "text-pigeon-ink-muted hover:text-pigeon-ink"}`}
                  >
                    Generic AI
                  </button>
                </div>
                <button
                  onClick={() => copy(view.subject, view.paragraphs)}
                  className="text-sm font-semibold text-pigeon-sienna underline underline-offset-4 hover:opacity-80"
                >
                  Copy email
                </button>
              </div>
            )}
            {stage === 2 && mine && !typingDone && (
              <div className="flex justify-end">
                <button onClick={() => { setTypedCount(Infinity); }} className="text-sm font-semibold text-pigeon-ink-muted underline underline-offset-4 hover:text-pigeon-ink">
                  Skip animation
                </button>
              </div>
            )}

            <BroadcastWindow
              subject={view.subject}
              preview={view.preview}
              paragraphs={view.paragraphs}
              typing={showGeneric ? null : typingAt}
              empty={!mine || (!showFull && typedCount === 0 && stage < 2)}
              label={showGeneric ? "Generic draft" : "Draft"}
            />
          </div>
        </div>

        {stage === 3 && (
          <>
            <section className="try-fade-in rounded-2xl bg-pigeon-ink p-8 text-center text-pigeon-cream md:p-10">
              <h3 className="font-heading text-2xl md:text-3xl">That was one email. Your launch needs nine.</h3>
              <p className="mx-auto mt-3 max-w-xl text-pigeon-cream/75">
                Pigeon writes the full sequence in your voice, timed to your cart dates, with three tone options for the final call.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/sign-up" className="rounded-xl bg-pigeon-sienna px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-orange-600">
                  Write my full launch sequence →
                </Link>
                <Link href="/demo" className="rounded-xl border border-pigeon-cream/30 px-7 py-3.5 text-sm font-semibold text-pigeon-cream transition-colors hover:bg-white/10">
                  See Jordan&apos;s full demo
                </Link>
              </div>
            </section>
            <p className="text-center text-sm text-pigeon-ink-muted">
              <button onClick={() => { setStatus("idle"); setResult(null); }} className="font-semibold text-pigeon-sienna underline underline-offset-4 hover:opacity-80">
                Edit and try again
              </button>
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-2xl space-y-8" noValidate>
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl text-pigeon-ink">1. Paste something you&apos;ve sent</h2>
            <p className="mt-1 text-sm text-pigeon-ink-muted">One to three emails you wrote. The more, the better it hears you.</p>
          </div>
          <button type="button" onClick={useSample} className="shrink-0 text-sm font-semibold text-pigeon-sienna underline underline-offset-4 hover:opacity-80">
            No emails handy? Use a sample
          </button>
        </div>

        {emails.map((value, i) => {
          const words = wordCount(value);
          const short = value.trim().length > 0 && words < LIMITS.minWordsPerEmail;
          return (
            <div key={i}>
              <label htmlFor={`email-${i}`} className="sr-only">Past email {i + 1}</label>
              <textarea
                id={`email-${i}`}
                value={value}
                onChange={(e) => setEmails((prev) => prev.map((x, j) => (j === i ? e.target.value.slice(0, LIMITS.maxCharsPerEmail) : x)))}
                rows={7}
                placeholder="Paste an email you've sent to your list…"
                className={`${fieldClass} resize-y`}
              />
              <div className="mt-1 flex items-center justify-between text-xs">
                <span className={short ? "text-pigeon-sienna" : "text-pigeon-ink-faint"}>
                  {words} words{short ? ` · at least ${LIMITS.minWordsPerEmail} needed` : ""}
                </span>
                {emails.length > 1 && (
                  <button type="button" onClick={() => setEmails((prev) => prev.filter((_, j) => j !== i))} className="font-semibold text-pigeon-ink-faint hover:text-pigeon-ink">
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {emails.length < LIMITS.maxEmails && (
          <button type="button" onClick={() => setEmails((prev) => [...prev, ""])} className="text-sm font-semibold text-pigeon-ink-muted hover:text-pigeon-ink">
            + Add another email
          </button>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl text-pigeon-ink">2. Tell us about your next launch</h2>
          <p className="mt-1 text-sm text-pigeon-ink-muted">Just enough for a teaser. No dates or prices needed.</p>
        </div>
        <div>
          <label htmlFor="program" className="mb-1.5 block text-sm font-semibold text-pigeon-ink">Program name</label>
          <input
            id="program"
            value={programName}
            onChange={(e) => setProgramName(e.target.value.slice(0, LIMITS.maxProgramName))}
            placeholder="e.g. The Mindset Shift Accelerator"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="change" className="mb-1.5 block text-sm font-semibold text-pigeon-ink">What changes for people who take it?</label>
          <textarea
            id="change"
            value={transformation}
            onChange={(e) => setTransformation(e.target.value.slice(0, LIMITS.maxTransformation))}
            rows={3}
            placeholder="Who it's for and what they walk away with, in a sentence or two."
            className={`${fieldClass} resize-y`}
          />
          <p className="mt-1 text-right text-xs text-pigeon-ink-faint">{transformation.length}/{LIMITS.maxTransformation}</p>
        </div>
      </section>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className="space-y-3" aria-live="polite">
        {status === "error" && error && (
          <p className="rounded-xl border border-[#EECCC4] bg-[#FDF0EE] px-4 py-3 text-sm text-[#B03010]">{error}</p>
        )}
        <button
          type="submit"
          disabled={!ready}
          className="inline-flex w-full items-center justify-center rounded-xl bg-pigeon-sienna px-7 py-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Write my launch teaser →
        </button>
        <p className="text-center text-xs text-pigeon-ink-faint">
          Free, no account. We don&apos;t save what you paste.
        </p>
      </div>
    </form>
  );
}
