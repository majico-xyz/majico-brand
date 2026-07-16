import { describe, expect, it } from "vitest";
import {
  deriveEffectivePositioning,
  derivePositioningLine,
  POSITIONING_LINE_MAX_LENGTH,
} from "./derive-effective-positioning.js";

describe("deriveEffectivePositioning", () => {
  it("prefers explicit competitive positioning", () => {
    expect(
      deriveEffectivePositioning({
        competitivePositioning: "Founder-direct brand OS.",
        nicheIntent: "Other intent.",
        oneLiner: "Ship fast.",
      })
    ).toBe("Founder-direct brand OS.");
  });

  it("falls back to niche intent when competitive positioning is empty", () => {
    expect(
      deriveEffectivePositioning({
        nicheIntent: "Practical brand toolkit for indie SaaS.",
      })
    ).toBe("Practical brand toolkit for indie SaaS.");
  });

  it("combines one-liner and audience when positioning is missing", () => {
    expect(
      deriveEffectivePositioning({
        productName: "MinuteForge",
        oneLiner: "Ship a credible brand in one session.",
        audience: "solo SaaS founders",
      })
    ).toBe(
      "For solo SaaS founders, MinuteForge: Ship a credible brand in one session."
    );
  });

  it("uses brand story sentence when long enough", () => {
    expect(
      deriveEffectivePositioning({
        brandStory:
          "We help founders ship credible brands without agencies. More detail here.",
      })
    ).toContain("founders ship credible brands");
  });

  it("skips very short brand story sentences", () => {
    expect(
      deriveEffectivePositioning({
        brandStory: "Too short.",
        oneLiner: "Ship faster.",
      })
    ).toBe("Ship faster.");
  });

  it("uses first sentence without terminal punctuation", () => {
    expect(
      deriveEffectivePositioning({
        brandStory:
          "Founders need credible brands without agency overhead today",
      })
    ).toContain("Founders need credible brands");
  });

  it("returns the full trimmed story when no sentence delimiter exists", () => {
    expect(
      deriveEffectivePositioning({
        brandStory:
          "Founders need credible brands without agency overhead today and beyond",
      })
    ).toBe(
      "Founders need credible brands without agency overhead today and beyond"
    );
  });

  it("falls back through tagline, niche, and generic tiers", () => {
    expect(
      deriveEffectivePositioning({
        productName: "Acme",
        oneLiner: "Ship faster.",
      })
    ).toBe("Ship faster.");

    expect(
      deriveEffectivePositioning({
        productName: "Acme",
        tagline: "Brand OS for builders",
      })
    ).toBe("Acme: Brand OS for builders");

    expect(
      deriveEffectivePositioning({
        productName: "Acme",
        audience: "founders",
        nicheKeywords: ["devtools", "branding"],
      })
    ).toContain("founders");

    expect(
      deriveEffectivePositioning({
        productName: "Acme",
        audience: "founders",
      })
    ).toContain("founders");

    expect(
      deriveEffectivePositioning({
        productName: "Acme",
        nicheKeywords: ["devtools"],
      })
    ).toContain("devtools");

    expect(deriveEffectivePositioning({})).toContain("target market");
  });

  it("uses full brand story when first-sentence regex does not match", () => {
    expect(
      deriveEffectivePositioning({
        brandStory:
          ". Founders need credible brands without agency overhead today.",
      })
    ).toBe(". Founders need credible brands without agency overhead today.");
  });

  it("defaults product name when omitted", () => {
    expect(
      deriveEffectivePositioning({
        tagline: "Brand OS",
      })
    ).toBe("This product: Brand OS");
  });
});

describe("derivePositioningLine", () => {
  const longCompetitiveCopy =
    "Unlike Microsoft Teams, Fireflies, Otter, and generic meeting bots, MinuteForge turns every standup into actionable product decisions with repo-native brand artifacts. Teams drown in transcripts; we ship positioning, palette, and copy in one flow.";

  it("prefers one-liner over competitive positioning", () => {
    expect(
      derivePositioningLine({
        oneLiner: "Repo-native brand guidelines from a brief.",
        competitivePositioning: longCompetitiveCopy,
      })
    ).toBe("Repo-native brand guidelines from a brief.");
  });

  it("does not fall back to competitive positioning when one-liner is missing", () => {
    expect(
      derivePositioningLine({
        competitivePositioning: longCompetitiveCopy,
        oneLiner: null,
      })
    ).not.toContain("Microsoft Teams");
    expect(
      derivePositioningLine({
        competitivePositioning: longCompetitiveCopy,
      })
    ).toContain("target market");
  });

  it("truncates wrongly long one-liners to a single short line", () => {
    const line = derivePositioningLine({
      oneLiner: longCompetitiveCopy,
    });
    expect(line.length).toBeLessThanOrEqual(POSITIONING_LINE_MAX_LENGTH + 1);
    expect(line.length).toBeLessThan(longCompetitiveCopy.length);
    expect(line.endsWith("…")).toBe(true);
  });

  it("truncates long one-liners at char boundary when the last space is early", () => {
    const oneLiner = `${"A".repeat(50)} ${"B".repeat(200)}`;
    const line = derivePositioningLine({ oneLiner });
    expect(line.length).toBeLessThanOrEqual(POSITIONING_LINE_MAX_LENGTH + 1);
    expect(line.endsWith("…")).toBe(true);
    expect(line.startsWith("A".repeat(50))).toBe(true);
  });

  it("uses first sentence when it fits the positioning line budget", () => {
    const oneLiner =
      "Ship repo-native brand guidelines from a brief. " +
      "Unlike Microsoft Teams, Fireflies, Otter, and generic meeting bots, MinuteForge turns every standup into actionable product decisions with repo-native brand artifacts.";
    const line = derivePositioningLine({ oneLiner });
    expect(line).toBe("Ship repo-native brand guidelines from a brief.");
  });

  it("falls back through tagline, brand story, hero support, and audience", () => {
    expect(
      derivePositioningLine({
        productName: "Acme",
        tagline: "Brand OS for builders",
      })
    ).toBe("Acme: Brand OS for builders");

    expect(
      derivePositioningLine({
        brandStory:
          "We help founders ship credible brands without agencies. More detail here.",
      })
    ).toContain("founders ship credible brands");

    expect(
      derivePositioningLine({
        brandStory: "Too short.",
        heroSupport: "Private agent workflows for Acme.",
      })
    ).toBe("Private agent workflows for Acme.");

    expect(
      derivePositioningLine({
        productName: "Acme",
        heroSupport: "Private agent workflows for Acme.",
      })
    ).toBe("Private agent workflows for Acme.");

    expect(
      derivePositioningLine({
        productName: "Acme",
        audience: "solo founders",
      })
    ).toBe("Acme delivers a focused solution for solo founders.");
  });
});
