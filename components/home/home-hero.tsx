import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, MessageCircle, Truck } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

const PENDANT = "/images/pendants/WhatsApp Image 2026-10-05 at 21.59.06.jpeg";
const WALL_ART = "/images/metal customize/jazz-band-metal-wall-art.jpg";
const NECKLACE = "/splash-bg.jpg";

/** Small frosted label pinned to a photo tile. */
function TileLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-brand-ink-deep/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-accent-light backdrop-blur-sm">
      {children}
    </span>
  );
}

/** A photo tile that rises in after `delay`. */
function Tile({
  src,
  alt,
  label,
  sizes,
  delay,
  className,
  imageClassName,
  priority,
}: {
  src: string;
  alt: string;
  label?: string;
  sizes: string;
  delay: number;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ring-1 ring-brand-accent-light/20 ${className ?? ""}`}
      style={{ animation: `rise-in 700ms var(--ease-out) ${delay}ms both` }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        quality={90}
        sizes={sizes}
        className={`object-cover transition-transform duration-700 ease-out hover:scale-[1.04] ${imageClassName ?? ""}`}
      />
      {label && <TileLabel>{label}</TileLabel>}
    </div>
  );
}

/**
 * Home hero: statement and actions on the left, an offset photo mosaic on the right.
 * The mosaic's height follows the viewport (capped) so the hero stays above the fold.
 */
export function HomeHero() {
  return (
    <section className="overflow-hidden bg-brand-ink-deep text-white">
      <div className="container-main grid items-center gap-8 py-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:gap-14 lg:py-12">
        <div className="rise-in max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent-light sm:text-sm">
            Crafted in Sri Lanka
          </p>
          <h1 className="mt-3 text-[2.4rem] leading-[1.04] text-white sm:text-5xl lg:text-6xl">
            Pieces made to be kept.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75 md:text-lg">
            Pendants, medals, necklaces and metal wall art, made to order and delivered anywhere in the island.
            Pay in cash when it arrives.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="#shop"
              className="press inline-flex h-12 items-center gap-2 rounded-full bg-brand-accent-light px-7 text-[15px] font-semibold text-brand-ink-deep hover:bg-brand-accent-soft"
            >
              Shop now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/?personalized=1#shop"
              className="press inline-flex h-12 items-center rounded-full border border-white/25 px-7 text-[15px] font-semibold text-white hover:border-brand-accent-light hover:text-brand-accent-light"
            >
              Custom orders
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-white/75">
            <li className="flex items-center gap-2">
              <Banknote className="h-4 w-4 shrink-0 text-brand-accent-light" />
              Cash on delivery
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-brand-accent-light" />
              Islandwide delivery
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 shrink-0 text-brand-accent-light" />
              Help on WhatsApp
            </li>
          </ul>
        </div>

        {/* Phones: a compact strip so the hero still fits one screen */}
        <div className="grid grid-cols-3 gap-2.5 sm:hidden">
          <Tile src={PENDANT} alt="Gold heart pendant" sizes="33vw" delay={150} className="aspect-square" priority />
          <Tile src={WALL_ART} alt="Metal wall art" sizes="33vw" delay={250} className="aspect-square" />
          <Tile src={NECKLACE} alt="Gold necklace on black satin" sizes="33vw" delay={350} className="aspect-square" imageClassName="object-[30%_center]" />
        </div>

        {/* Tablet and up: offset mosaic. Width follows the height via aspect ratio. */}
        <div className="relative hidden aspect-[10/9] sm:block sm:h-[min(400px,calc(100svh-240px))] sm:min-h-72 lg:h-[min(480px,calc(100svh-220px))]">
          {/* Thin gold arch, a nod to Kandyan doorways, framing the mosaic */}
          <div
            aria-hidden
            className="absolute -right-3 -top-3 h-[62%] w-[56%] rounded-t-full border border-b-0 border-brand-accent-light/30"
          />

          <div className="relative grid h-full grid-cols-[1.05fr_1fr] gap-3">
            {/* Left column: tall pendant, sits higher */}
            <Tile
              src={PENDANT}
              alt="Gold heart pendant set with a violet stone"
              label="Pendants"
              sizes="(max-width: 1024px) 220px, 270px"
              delay={150}
              className="mb-8 h-[calc(100%-2rem)]"
              priority
            />

            {/* Right column: drops lower for an offset rhythm */}
            <div className="mt-8 flex min-h-0 flex-col gap-3">
              <Tile
                src={WALL_ART}
                alt="Laser-cut metal wall art of a jazz band"
                label="Wall art"
                sizes="(max-width: 1024px) 200px, 250px"
                delay={280}
                className="min-h-0 flex-[1.25]"
              />
              <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
                <Tile
                  src={NECKLACE}
                  alt="Gold necklace on black satin"
                  sizes="130px"
                  delay={400}
                  className="h-full"
                  imageClassName="object-[30%_center]"
                />
                <div
                  className="flex h-full flex-col justify-between rounded-2xl bg-brand-accent-light p-3 text-brand-ink-deep"
                  style={{ animation: "rise-in 700ms var(--ease-out) 520ms both" }}
                >
                  <LogoMark className="h-9 w-9" />
                  <p className="text-[13px] font-semibold leading-tight">
                    Made to order
                    <span className="block font-normal opacity-75">in 3–7 days</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
