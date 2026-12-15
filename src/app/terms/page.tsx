import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use and community guidelines for Azza.",
};

export default function TermsPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@azza.website";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B52B27]">
          Azza · azza.website
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-2 text-xs text-[#4B5E56]">Last updated: 15 December 2026</p>

        <div className="mt-7 space-y-6 text-sm leading-relaxed text-[#15221D]">
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              1. Using Azza
            </h2>
            <p className="text-[#4B5E56]">
              Azza provides free tools to coordinate Secret Gift Exchanges and create shareable
              Friendship Awards. Azza does not process payments, hold funds, purchase gifts, or
              manage shipping or delivery between participants.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              2. Gift exchange rules
            </h2>
            <p className="text-[#4B5E56]">
              Gift exchange groups require at least three active participants. Once the group
              host starts the exchange, memberships and gift requests are locked and assignments
              cannot be reshuffled. Participants are responsible for external product links they
              share.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              3. Friendship Awards &amp; abuse policy
            </h2>
            <p className="text-[#4B5E56]">
              Friendship Awards are designed for lighthearted banter and celebration among
              friends. You may not use Azza to publish threats, hate speech, sexual harassment,
              doxxing, impersonation, or targeted humiliation. Public award pages include a
              Report button; we reserve the right to disable reported pages that violate these
              rules.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              4. Takedowns &amp; contact
            </h2>
            <p className="text-[#4B5E56]">
              For takedown requests, abuse reports, or general questions, contact{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-[#0F3D2E] underline"
              >
                {supportEmail}
              </a>
              .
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
