import type { TeaserRequest } from "./types";

export const LIMITS = {
  maxEmails: 3,
  minWordsPerEmail: 25,
  maxCharsPerEmail: 2500,
  maxCharsTotal: 6000,
  minProgramName: 2,
  maxProgramName: 80,
  minTransformation: 15,
  maxTransformation: 400,
  maxBodyBytes: 20_000,
} as const;

export const RATE = {
  perIpPerHour: 3,
  perIpPerDay: 6,
  globalPerDay: 400,
} as const;

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

export function cleanText(input: string): string {
  return input
    .replace(LONE_SURROGATE, "\uFFFD")
    .replace(CONTROL_CHARS, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

type Validation =
  | { ok: true; value: TeaserRequest }
  | { ok: false; error: string };

export function validateRequest(body: unknown): Validation {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request." };
  }
  const { emails, programName, transformation } = body as Record<string, unknown>;

  if (!Array.isArray(emails) || emails.some((e) => typeof e !== "string")) {
    return { ok: false, error: "Paste at least one email." };
  }
  const cleanedEmails = (emails as string[]).map(cleanText).filter(Boolean);
  if (cleanedEmails.length < 1 || cleanedEmails.length > LIMITS.maxEmails) {
    return { ok: false, error: `Paste between 1 and ${LIMITS.maxEmails} emails.` };
  }
  for (const e of cleanedEmails) {
    if (wordCount(e) < LIMITS.minWordsPerEmail) {
      return {
        ok: false,
        error: `Each email needs at least ${LIMITS.minWordsPerEmail} words so Pigeon can hear your voice.`,
      };
    }
    if (e.length > LIMITS.maxCharsPerEmail) {
      return { ok: false, error: "One of your emails is too long. Trim it to the best 2,500 characters." };
    }
  }
  if (cleanedEmails.join("").length > LIMITS.maxCharsTotal) {
    return { ok: false, error: "That's a lot of text. Try fewer or shorter emails." };
  }

  if (typeof programName !== "string" || typeof transformation !== "string") {
    return { ok: false, error: "Tell us about your program." };
  }
  const name = cleanText(programName);
  const change = cleanText(transformation);
  if (name.length < LIMITS.minProgramName || name.length > LIMITS.maxProgramName) {
    return { ok: false, error: "Give your program a name (up to 80 characters)." };
  }
  if (change.length < LIMITS.minTransformation || change.length > LIMITS.maxTransformation) {
    return { ok: false, error: "Describe what changes for people in a sentence or two (up to 400 characters)." };
  }

  return { ok: true, value: { emails: cleanedEmails, programName: name, transformation: change } };
}

/** Escape delimiter characters before interpolating visitor text into the prompt. */
export function escapeForPrompt(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function unescapeFromPrompt(text: string): string {
  return text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
