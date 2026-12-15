import Link from "next/link";
import { AzzaWordmark } from "./AzzaLogo";

export function SiteFooter() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@useazza.tech";

  return (
    <footer className="border-t border-[#E4DAC9] bg-[#F4ECE0]/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <AzzaWordmark size={28} />
            <span className="text-xs font-medium text-[#4B5E56]">useazza.tech</span>
          </div>
          <p className="text-sm text-[#4B5E56]">
            Your friends. Your secrets. Your Christmas.
          </p>
        </div>

        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4B5E56]"
          aria-label="Footer links"
        >
          <Link href="/gift-exchange/new" className="py-1.5 hover:text-[#0F3D2E]">
            Gift Exchange
          </Link>
          <Link href="/awards" className="py-1.5 hover:text-[#0F3D2E]">
            Friendship Awards
          </Link>
          <Link href="/privacy" className="py-1.5 hover:text-[#0F3D2E]">
            Privacy
          </Link>
          <Link href="/terms" className="py-1.5 hover:text-[#0F3D2E]">
            Terms
          </Link>
          <a href={`mailto:${supportEmail}`} className="py-1.5 hover:text-[#0F3D2E]">
            Support
          </a>
        </nav>
      </div>
    </footer>
  );
}
