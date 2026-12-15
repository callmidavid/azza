import Link from "next/link";
import { Gift, Trophy } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B52B27]">404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0F3D2E]">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-2 text-sm text-[#4B5E56]">
          This link may have expired or been mistyped. Start a Secret Gift Exchange or create a
          Friendship Award below.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/gift-exchange/new"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-sm font-bold text-[#FFFDF9]"
          >
            <Gift className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
            <span>Create Gift Exchange</span>
          </Link>
          <Link
            href="/awards"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 px-6 text-sm font-semibold text-[#0F3D2E]"
          >
            <Trophy className="h-4 w-4 text-[#B52B27]" aria-hidden="true" />
            <span>Create an Award</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
