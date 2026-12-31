export type TeaserRequest = {
  emails: string[];
  programName: string;
  transformation: string;
};

export type VoiceTrait = {
  label: string;
  /** Exact quote from the visitor's own emails, or "" if it could not be verified. */
  evidence: string;
};

export type TeaserResult = {
  voiceTraits: VoiceTrait[];
  teaser: { subject: string; preview: string; paragraphs: string[] };
  generic: { subject: string; paragraphs: string[] };
};
