import { describe, expect, it } from "vitest";
import {
  createAwardSchema,
  createGroupSchema,
  giftRequestSchema,
} from "@/lib/validation";
import { buildXAwardShareText, buildXShareHref } from "@/lib/share";

describe("input validation", () => {
  it("validates group creation and budget constraints", () => {
    const valid = createGroupSchema.parse({
      name: "  Lagos Squad Christmas  ",
      creatorDisplayName: "Ada",
      currency: "NGN",
      budgetMin: 10000,
      budgetMax: 25000,
    });
    expect(valid.name).toBe("Lagos Squad Christmas");
    expect(valid.currency).toBe("NGN");

    expect(() =>
      createGroupSchema.parse({
        name: "X",
        creatorDisplayName: "Ada",
      })
    ).toThrow();

    expect(() =>
      createGroupSchema.parse({
        name: "Valid Name",
        creatorDisplayName: "Ada",
        budgetMin: 50000,
        budgetMax: 10000,
      })
    ).toThrow(/Maximum budget/i);
  });

  it("rejects unsafe non-http(s) URLs in gift requests (SSRF/XSS mitigation)", () => {
    expect(() =>
      giftRequestSchema.parse({
        title: "Wireless Earbuds",
        productUrl: "javascript:alert(1)",
      })
    ).toThrow();

    expect(() =>
      giftRequestSchema.parse({
        title: "Wireless Earbuds",
        imageUrl: "data:text/html,<script>alert(1)</script>",
      })
    ).toThrow();

    const valid = giftRequestSchema.parse({
      title: "Matcha Whisk Set",
      productUrl: "https://example.com/matcha?ref=azza",
      preferences: "Sage green ceramic",
    });
    expect(valid.productUrl).toBe("https://example.com/matcha?ref=azza");
  });

  it("accepts emojis and trims/validates award names and messages", () => {
    const parsed = createAwardSchema.parse({
      templateKey: "best-stupid-friend",
      recipientName: "Tunde 🔥🎉",
      customMessage: "Line 1\nLine 2 <not-html>",
      themeKey: "evergreen-gold",
    });
    expect(parsed.recipientName).toBe("Tunde 🔥🎉");
    expect(parsed.customMessage).toContain("Line 1\nLine 2");

    expect(() =>
      createAwardSchema.parse({
        templateKey: "best-stupid-friend",
        recipientName: "A".repeat(51),
      })
    ).toThrow();
  });

  it("builds Share on X intent URLs with recipient, award title, and share link", () => {
    const text = buildXAwardShareText("Ada", "CEO of Talking Nonsense");
    const href = buildXShareHref(text, "https://useazza.tech/a/demo-slug");
    expect(href).toContain("https://x.com/intent/tweet?");
    expect(href).toContain("Ada");
    expect(href).toContain("useazza.tech");
    expect(href).toContain(encodeURIComponent("https://useazza.tech/a/demo-slug"));
  });
});
