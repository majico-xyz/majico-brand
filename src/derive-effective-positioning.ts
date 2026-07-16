export type EffectivePositioningInput = {
  competitivePositioning?: string | null;
  nicheIntent?: string | null;
  brandStory?: string | null;
  oneLiner?: string | null;
  tagline?: string | null;
  audience?: string | null;
  productName?: string | null;
  nicheKeywords?: string[];
  /** Short hero/support copy from guidelines overview snapshot. */
  heroSupport?: string | null;
};

/** Max length for guideline "Positioning line" / copy guardrail one-liners. */
export const POSITIONING_LINE_MAX_LENGTH = 160;

function pickTrimmedString(
  ...candidates: Array<string | null | undefined>
): string | null {
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }
  return null;
}

function firstSentence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^[^.!?]+[.!?]?/);
  return (match?.[0] ?? trimmed).trim();
}

/**
 * Resolve display-ready competitive positioning from project, brief, and job fields.
 * Priority: explicit competitive positioning -> niche intent -> brand story -> one-liner/audience -> tagline -> generic.
 */
export function deriveEffectivePositioning(
  input: EffectivePositioningInput
): string {
  const explicit = pickTrimmedString(
    input.competitivePositioning,
    input.nicheIntent
  );
  if (explicit) return explicit;

  const brandStory = pickTrimmedString(input.brandStory);
  if (brandStory) {
    const sentence = firstSentence(brandStory);
    if (sentence.length >= 24) return sentence;
  }

  const oneLiner = pickTrimmedString(input.oneLiner);
  const audience = pickTrimmedString(input.audience);
  const productName = pickTrimmedString(input.productName) ?? "This product";
  const tagline = pickTrimmedString(input.tagline);

  if (oneLiner && audience) {
    return `For ${audience}, ${productName}: ${oneLiner}`;
  }
  if (oneLiner) return oneLiner;
  if (tagline) return `${productName}: ${tagline}`;

  const nicheHint =
    input.nicheKeywords && input.nicheKeywords.length > 0
      ? input.nicheKeywords.slice(0, 4).join(", ")
      : null;

  if (audience && nicheHint) {
    return `${productName} serves ${audience} in ${nicheHint} with a focused, credible brand experience.`;
  }
  if (audience) {
    return `${productName} delivers a focused solution for ${audience}.`;
  }
  if (nicheHint) {
    return `${productName} targets ${nicheHint} with a differentiated, practical brand promise.`;
  }

  return `${productName} delivers a focused solution for its target market.`;
}

function truncatePositioningLine(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length <= POSITIONING_LINE_MAX_LENGTH) return trimmed;

  const sentence = firstSentence(trimmed);
  if (sentence.length <= POSITIONING_LINE_MAX_LENGTH && sentence.length >= 24) {
    return sentence;
  }

  const slice = trimmed.slice(0, POSITIONING_LINE_MAX_LENGTH);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 60 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trim()}…`;
}

/**
 * Resolve a short positioning one-liner for copy guardrails and "Positioning line"
 * sections. Never uses competitive positioning or niche intent — those belong in the
 * longer Positioning panel.
 */
export function derivePositioningLine(
  input: EffectivePositioningInput
): string {
  const oneLiner = pickTrimmedString(input.oneLiner);
  if (oneLiner) return truncatePositioningLine(oneLiner);

  const tagline = pickTrimmedString(input.tagline);
  const productName = pickTrimmedString(input.productName) ?? "This product";
  if (tagline) return truncatePositioningLine(`${productName}: ${tagline}`);

  const brandStory = pickTrimmedString(input.brandStory);
  if (brandStory) {
    const sentence = firstSentence(brandStory);
    if (sentence.length >= 24) return truncatePositioningLine(sentence);
  }

  const heroSupport = pickTrimmedString(input.heroSupport);
  if (heroSupport) return truncatePositioningLine(heroSupport);

  const audience = pickTrimmedString(input.audience);
  if (audience) {
    return truncatePositioningLine(
      `${productName} delivers a focused solution for ${audience}.`
    );
  }

  return truncatePositioningLine(
    `${productName} delivers a focused solution for its target market.`
  );
}
