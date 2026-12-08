"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { orderPlacedLink, placedOrderKey, type PlacedOrderSummary } from "@/lib/whatsapp";

/**
 * Opens WhatsApp with the order already written out, addressed to the shop.
 * The details come from this browser tab (saved at checkout); on any other
 * device the message carries the order number only.
 */
export function SendOrderWhatsApp({ orderNumber }: { orderNumber: string }) {
  const [href, setHref] = useState(() => orderPlacedLink(orderNumber));

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(placedOrderKey(orderNumber));
      if (raw) setHref(orderPlacedLink(orderNumber, JSON.parse(raw) as PlacedOrderSummary));
    } catch {
      // Unreadable storage: keep the order-number-only message
    }
  }, [orderNumber]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="press inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-brand-ink px-6 text-[15px] font-semibold text-white hover:bg-brand-ink-soft"
    >
      <WhatsAppIcon className="h-5 w-5" />
      Send order on WhatsApp
    </a>
  );
}
