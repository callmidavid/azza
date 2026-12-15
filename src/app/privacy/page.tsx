import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Azza handles gift exchange privacy, participant sessions, and Friendship Awards.",
};

export default function PrivacyPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@azza.website";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B52B27]">
          Azza · azza.website
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-[#4B5E56]">Last updated: 15 December 2026</p>

        <div className="mt-7 space-y-6 text-sm leading-relaxed text-[#15221D]">
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              1. Minimal data collection
            </h2>
            <p className="text-[#4B5E56]">
              Azza is built to work without asking for your email address, phone number, or home
              address. When you join a Secret Gift Exchange, we collect only your chosen display
              name, your optional group settings, and your one gift request. When you create a
              Friendship Award, we store only the template key, recipient display name, optional
              short message, and selected card theme.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              2. How gift requester anonymity works
            </h2>
            <p className="text-[#4B5E56]">
              When a group exchange starts, your assigned Secret Santa sees your gift title,
              description, preferences, and optional product/reference links—never your display
              name, member ID, or session identifier. Group hosts can view only who has joined
              and whether each member has submitted a request, never gift contents or
              assignments.
            </p>
            <p className="text-[#4B5E56]">
              Please keep in mind that absolute anonymity cannot be guaranteed if your gift wish
              uniquely identifies you to friends who know your taste, or if you share your
              request outside Azza.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              3. Sessions &amp; private pages
            </h2>
            <p className="text-[#4B5E56]">
              Membership in a gift exchange is authenticated with an HttpOnly, SameSite session
              cookie stored as a cryptographic hash in our database. Private group routes are
              marked <code className="rounded bg-[#F4ECE0] px-1.5 py-0.5 text-xs">noindex</code>{" "}
              and are excluded from search engines and public metadata.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              4. Retention &amp; deletion requests
            </h2>
            <p className="text-[#4B5E56]">
              We do not automatically wipe group data immediately after Christmas so you can
              reference your exchange details through the holidays. To request deletion of a
              Friendship Award or a gift exchange group, email{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-[#0F3D2E] underline"
              >
                {supportEmail}
              </a>{" "}
              with the share link or group ID.
            </p>
          </section>
        </div>

        <div className="mt-8 border-t border-[#E4DAC9] pt-5">
          <Link href="/" className="text-sm font-semibold text-[#0F3D2E] hover:underline">
            &larr; Back to Azza home
          </Link>
        </div>
      </div>
    </div>
  );
}
