// =============================================================
// Kandyan Arts — Custom 404 Page
// =============================================================

import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <LogoMark className="rise-in mb-8 h-20 w-20" />
      <p className="tabular font-heading font-semibold text-2xl text-brand-accent-deep">404</p>
      <h1 className="mt-2 text-4xl md:text-5xl">We couldn&apos;t find that page</h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
        The link may be old, or the piece may no longer be in the collection.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/#shop"
          className="press inline-flex h-12 items-center justify-center rounded-full bg-brand-ink px-7 text-[15px] font-semibold text-white hover:bg-brand-ink-soft"
        >
          Browse the collection
        </Link>
        <Link
          href="/contact"
          className="press inline-flex h-12 items-center justify-center rounded-full border border-brand-ink/25 bg-white px-7 text-[15px] font-semibold text-brand-ink hover:border-brand-ink"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
