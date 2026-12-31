"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { GeneratingIndicator } from "@/components/generating-indicator";
import { LIMITS, wordCount } from "@/lead-magnet/lib/limits";
import { SAMPLE } from "@/lead-magnet/lib/sample";
import type { TeaserResult } from "@/lead-magnet/lib/types";

type Status = "idle" | "loading" | "done" | "error";

const fieldClass =
  "w-full rounded-xl border border-pigeon-warm-rule bg-white px-4 py-3 text-[15px] text-pigeon-ink placeholder:text-pigeon-ink-faint focus:border-pigeon-sienna focus:outline-none focus:ring-2 focus:ring-pigeon-sienna/20";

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
    if (!ready || status === "loading") return;
    setStatus("loading");
    setError(null);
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
      setShowGeneric(false);
      setStatus("done");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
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

  if (status === "done" && result) {
    return (
      <div ref={resultRef} className="mt-12 scroll-mt-6 space-y-8">
        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          <aside className="rounded-2xl border border-pigeon-warm-rule bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-pigeon-ink-faint">Your voice snapshot</p>
            <ul className="mt-4 space-y-4">
              {result.voiceTraits.map((t) => (
                <li key={t.label}>
                  <span className="inline-block rounded-full bg-pigeon-sage-lt px-2.5 py-0.5 text-xs font-semibold text-pigeon-sage">
                    {t.label}
                  </span>
                  {t.evidence && (
                    <p className="mt-1.5 text-sm italic leading-snug text-pigeon-ink-muted">&ldquo;{t.evidence}&rdquo;</p>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-pigeon-warm-rule pt-4 text-xs leading-relaxed text-pigeon-ink-faint">
              Pulled from the emails you pasted. Pigeon uses five to build your full profile.
            </p>
          </aside>

          <div className="space-y-4">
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
                onClick={() =>
                  showGeneric
                    ? copy(result.generic.subject, result.generic.paragraphs)
                    : copy(result.teaser.subject, result.teaser.paragraphs)
                }
                className="text-sm font-semibold text-pigeon-sienna underline underline-offset-4 hover:opacity-80"
              >
                Copy email
              </button>
            </div>

            <article
              className={`rounded-2xl border bg-white p-6 shadow-sm md:p-8 ${showGeneric ? "border-pigeon-warm-rule" : "border-pigeon-sienna/40"}`}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-pigeon-ink-faint">
                {showGeneric ? "What a generic AI tool would send" : "Launch teaser · written in your voice"}
              </p>
              <h2 className="mt-3 font-heading text-2xl text-pigeon-ink">
                {showGeneric ? result.generic.subject : result.teaser.subject}
              </h2>
              {!showGeneric && result.teaser.preview && (
                <p className="mt-1 text-sm text-pigeon-ink-faint">{result.teaser.preview}</p>
              )}
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-pigeon-ink">
                {(showGeneric ? result.generic.paragraphs : result.teaser.paragraphs).map((p, i) => (
                  <p key={i} className="whitespace-pre-line">{p}</p>
                ))}
              </div>
            </article>
          </div>
        </div>

        <section className="rounded-2xl bg-pigeon-ink p-8 text-center text-pigeon-cream md:p-10">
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
          <button onClick={() => setStatus("idle")} className="font-semibold text-pigeon-sienna underline underline-offset-4 hover:opacity-80">
            Edit and try again
          </button>
        </p>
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
          disabled={!ready || status === "loading"}
          className="inline-flex w-full items-center justify-center rounded-xl bg-pigeon-sienna px-7 py-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "loading" ? <GeneratingIndicator label="Listening to your voice" /> : "Write my launch teaser →"}
        </button>
        <p className="text-center text-xs text-pigeon-ink-faint">
          Free, no account. We don&apos;t save what you paste.
        </p>
      </div>
    </form>
  );
}
