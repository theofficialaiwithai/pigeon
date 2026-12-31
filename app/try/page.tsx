import Link from "next/link";
import { Logo } from "@/components/logo";
import { TryClient } from "@/lead-magnet/components/TryClient";

export const metadata = {
  title: "Try Pigeon free — hear your launch email in your own voice",
  description:
    "Paste a past email or two, tell Pigeon about your next launch, and get a launch teaser that sounds like you. No sign-up.",
};

export default function TryPage() {
  return (
    <div className="min-h-screen bg-pigeon-cream">
      <nav className="border-b border-pigeon-warm-rule bg-white/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Pigeon home">
            <Logo variant="compact" />
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/demo" className="text-sm font-medium text-pigeon-ink-muted transition-colors hover:text-pigeon-ink">
              Live Demo
            </Link>
            <Link
              href="/sign-up"
              className="rounded-lg bg-pigeon-ink px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-pigeon-ink/90"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-12 md:py-16">
        <header className="mx-auto max-w-2xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-pigeon-sienna/30 bg-pigeon-sienna/10 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-pigeon-sienna" />
            <span className="text-xs font-semibold text-pigeon-sienna">Free · no sign-up</span>
          </div>
          <h1 className="font-heading text-4xl leading-tight text-pigeon-ink md:text-5xl">
            Hear your launch email <span className="text-pigeon-sienna">in your own voice.</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-pigeon-ink-muted">
            Paste a past email or two and tell us about your next launch. Pigeon writes the teaser the way you would, then shows you what a generic AI would have sent instead.
          </p>
        </header>

        <TryClient />
      </main>
    </div>
  );
}
