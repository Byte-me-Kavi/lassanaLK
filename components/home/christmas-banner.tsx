import { Gift, Snowflake } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { createWhatsAppLink } from "@/lib/whatsapp";
import styles from "./christmas.module.css";

export function ChristmasBanner() {
  return (
    <aside aria-label="Christmas sale" className={styles.banner}>
      <div className="container-main relative flex items-center justify-center gap-3 py-2.5 sm:gap-6">
        <div className="flex flex-col gap-0.5 md:flex-row md:items-center md:gap-5">
          <strong className="flex items-center gap-2 font-heading text-lg leading-tight text-[#ffe3a6] sm:text-2xl">
            <Gift aria-hidden className="hidden size-6 min-[375px]:block" />
            Christmas Sale
          </strong>
          <span className="text-balance text-xs leading-snug sm:text-sm">
            Tap the WhatsApp button for offer details.
          </span>
        </div>
        <a
          href={createWhatsAppLink("Hi Kandyan Arts! Could you share the details of your Christmas sale?")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ask about the Christmas sale on WhatsApp"
          className="press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-brand-ink shadow-sm hover:bg-brand-sand focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-5"
        >
          <WhatsAppIcon className="size-5" />
          WhatsApp
        </a>
        <Snowflake aria-hidden className="absolute left-[6%] hidden size-8 -rotate-12 text-white/60 lg:block" />
        <Snowflake aria-hidden className="absolute right-[6%] hidden size-6 rotate-12 text-white/60 lg:block" />
      </div>
    </aside>
  );
}
