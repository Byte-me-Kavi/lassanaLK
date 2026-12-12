import Image from "next/image";
import Link from "next/link";
import { Banknote, MessageCircle, Snowflake, Truck } from "lucide-react";
import styles from "./christmas.module.css";

// Widened copy (satin extended at the sides) so the whole chain fits the wide tile
const NECKLACE = "/images/chains/chain-design-2-wide.jpg";
// Short clip of a finished name pendant in hand (portrait; cropped by object-cover)
const NAME_PENDANT_VIDEO = "/videos/gold-name-pendant-shani.mp4";
const NAME_PENDANT_POSTER = "/videos/gold-name-pendant-shani-poster.jpg";
const PENDANT = "/images/pendants/WhatsApp Image 2026-10-05 at 21.59.06.jpeg";
// All our own work
const MEDAL = "/images/medals/gold-winners-medal-in-hand.jpg";
const PLAQUE = "/images/plaques/engraved-gold-award-plaque-blue-velvet-box.jpg";

/** A photo tile that links to its category and rises in after `delay`. */
function Tile({
  href,
  src,
  alt,
  sizes,
  delay,
  className,
  imageClassName,
  priority,
}: {
  href: string;
  src: string;
  alt: string;
  sizes: string;
  delay: number;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={alt}
      className={`group relative block overflow-hidden rounded-2xl bg-brand-ink ${className ?? ""}`}
      style={{ animation: `rise-in 600ms var(--ease-out) ${delay}ms both` }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        quality={90}
        sizes={sizes}
        className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${imageClassName ?? ""}`}
      />
    </Link>
  );
}

/** A silent looping video tile, cropped to fill its slot like the photo tiles. */
function VideoTile({
  href,
  src,
  poster,
  label,
  delay,
  className,
  videoClassName,
}: {
  href: string;
  src: string;
  poster: string;
  label: string;
  delay: number;
  className?: string;
  videoClassName?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`group relative block overflow-hidden rounded-2xl bg-brand-ink ${className ?? ""}`}
      style={{ animation: `rise-in 600ms var(--ease-out) ${delay}ms both` }}
    >
      <video
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${videoClassName ?? ""}`}
      />
    </Link>
  );
}

/**
 * Home hero: statement and actions on the left, an offset photo mosaic on the right.
 * Phones get the same mosaic, shorter and without the offset. On larger screens its
 * height follows the viewport (capped) so the hero stays above the fold.
 */
export function HomeHero() {
  return (
    <section className={styles.hero}>
      <div aria-hidden="true" className={styles.lights} />
      <div className="container-main relative grid items-center gap-8 pt-12 pb-8 sm:py-12 lg:grid-cols-[1fr_auto] lg:gap-14">
        <div className="max-w-xl">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-accent-light">
            <Snowflake aria-hidden className="size-5" />
            Christmas gifts
          </p>
          <h1 className="text-[2.15rem] leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.5rem]">
            Custom pendants, medals and wall art
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70 sm:text-base md:text-lg">
            Make it personal this Christmas with a name, logo or photo. Made to order in Sri Lanka and delivered islandwide.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-7 sm:flex sm:flex-wrap">
            <Link
              href="#shop"
              className="press inline-flex h-12 items-center justify-center rounded-full bg-brand-accent-light px-2 text-[15px] font-semibold text-brand-ink-deep hover:bg-brand-accent-soft sm:px-7"
            >
              Shop now
            </Link>
            <Link
              href="/?personalized=1#shop"
              className="press inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-2 text-[15px] font-semibold text-white hover:border-white/60 sm:px-7"
            >
              Custom orders
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-white/65 sm:mt-8 sm:gap-x-6 sm:text-sm">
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

        {/* Mosaic: medal over necklace on the left; name pendant over plaque + pendant on the right */}
        <div className="aspect-[16/11] w-full sm:aspect-[10/9] sm:h-[min(400px,calc(100svh-240px))] sm:min-h-72 sm:w-auto lg:h-[min(480px,calc(100svh-220px))]">
          <div className="grid h-full grid-cols-[1.05fr_1fr] gap-2.5 sm:gap-3">
            <div className="flex min-h-0 flex-col gap-2.5 sm:mb-8 sm:gap-3">
              <Tile
                href="/medals"
                src={MEDAL}
                alt="Gold winner's medal made by Kandyan Arts, held in a hand"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 220px, 270px"
                delay={100}
                className="min-h-0 flex-[1.7]"
                imageClassName="object-[45%_60%]"
                priority
              />
              <Tile
                href="/necklaces"
                src={NECKLACE}
                alt="Gold rope chain necklace on cream satin"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 220px, 270px"
                delay={400}
                className="min-h-0 flex-1"
                imageClassName="object-center"
              />
            </div>

            <div className="flex min-h-0 flex-col gap-2.5 sm:mt-8 sm:gap-3">
              <VideoTile
                href="/custom-name-pendants"
                src={NAME_PENDANT_VIDEO}
                poster={NAME_PENDANT_POSTER}
                label="Gold name pendant made with the name Shani, held in hand"
                delay={200}
                className="min-h-0 flex-[1.25]"
                videoClassName="object-[42%_58%]"
              />
              <div className="grid min-h-0 flex-1 grid-cols-2 gap-2.5 sm:gap-3">
                <Tile
                  href="/products/engraved-award-plaque"
                  src={PLAQUE}
                  alt="Engraved gold award plaque in a blue velvet presentation box"
                  sizes="(max-width: 640px) 25vw, 130px"
                  delay={300}
                  className="h-full"
                  imageClassName="object-[48%_center]"
                />
                <Tile
                  href="/pendants"
                  src={PENDANT}
                  alt="Gold heart pendant set with a violet stone"
                  sizes="(max-width: 640px) 25vw, 130px"
                  delay={500}
                  className="h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
