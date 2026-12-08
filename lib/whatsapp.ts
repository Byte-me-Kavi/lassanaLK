// =============================================================
// Kandyan Arts — WhatsApp Deep Link Generator
// =============================================================

import { SITE_CONFIG } from "./constants";
import type { CartItem, CustomizationValue } from "./types";

const WHATSAPP_BASE = "https://wa.me/";

/**
 * Get the configured WhatsApp number.
 */
function getWhatsAppNumber(): string {
  return SITE_CONFIG.whatsappNumber;
}

/**
 * Create a WhatsApp deep link with a pre-filled message.
 */
export function createWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `${WHATSAPP_BASE}${getWhatsAppNumber()}?text=${encoded}`;
}

/**
 * Generate a WhatsApp link for a general inquiry.
 */
export function generalInquiryLink(): string {
  return createWhatsAppLink(
    `Hi Kandyan Arts,\n\nI'd like to know more about your collection.`
  );
}

/**
 * Generate a WhatsApp link for a product inquiry.
 */
export function productInquiryLink(
  productName: string,
  sku?: string | null
): string {
  let message = `Hi Kandyan Arts,\n\nI'm interested in:\n${productName}`;
  if (sku) {
    message += `\n\nProduct ID: ${sku}`;
  }
  message += `\n\nCould you provide more information?`;
  return createWhatsAppLink(message);
}

/**
 * Generate a WhatsApp link for a customized product inquiry.
 */
export function customizedProductInquiryLink(
  productName: string,
  customizations: CustomizationValue[],
  sku?: string | null
): string {
  let message = `Hi Kandyan Arts,\n\nI would like to order:\n\n${productName}`;

  if (sku) {
    message += `\nProduct ID: ${sku}`;
  }

  if (customizations.length > 0) {
    message += "\n";
    for (const c of customizations) {
      message += `\n${c.fieldLabel}: ${c.value}`;
    }
  }

  return createWhatsAppLink(message);
}

/**
 * Generate a WhatsApp link for order status inquiry.
 */
export function orderInquiryLink(orderNumber: string): string {
  return createWhatsAppLink(
    `Hi Kandyan Arts,\n\nI'd like to check on my order:\n\nOrder Number: ${orderNumber}`
  );
}

/** What the customer just ordered, kept in their browser tab for the WhatsApp message. */
export type PlacedOrderSummary = {
  orderNumber: string;
  items: { name: string; quantity: number; customizations: { label: string; value: string }[] }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: { name: string; phone: string; address: string; city: string; district: string; notes?: string };
};

const rs = (n: number) => `Rs. ${new Intl.NumberFormat("en-LK").format(n)}`;

/**
 * Generate a WhatsApp link the customer sends right after checkout, carrying the full order.
 * Falls back to the order number alone when the details are not available.
 */
export function orderPlacedLink(orderNumber: string, order?: PlacedOrderSummary | null): string {
  if (!order) {
    return createWhatsAppLink(
      `Hi Kandyan Arts,\n\nI just placed an order on your website.\n\nOrder number: ${orderNumber}`
    );
  }

  const lines = [`Hi Kandyan Arts,`, ``, `I just placed an order on your website.`, ``, `*Order ${order.orderNumber}*`];
  for (const item of order.items) {
    lines.push(`- ${item.name} x${item.quantity}`);
    for (const c of item.customizations) lines.push(`   ${c.label}: ${c.value}`);
  }
  lines.push(
    ``,
    `Subtotal: ${rs(order.subtotal)}`,
    `Delivery: ${order.deliveryFee ? rs(order.deliveryFee) : "Free"}`,
    `*Total: ${rs(order.total)}* (cash on delivery)`,
    ``,
    `*Deliver to*`,
    order.customer.name,
    order.customer.address,
    order.customer.city.toLowerCase() === order.customer.district.toLowerCase()
      ? order.customer.city
      : `${order.customer.city}, ${order.customer.district}`,
    `Phone: ${order.customer.phone}`
  );
  if (order.customer.notes) lines.push(``, `Note: ${order.customer.notes}`);
  return createWhatsAppLink(lines.join("\n"));
}

/** sessionStorage key for a placed order's summary. */
export const placedOrderKey = (orderNumber: string) => `ka-order:${orderNumber}`;

/**
 * Generate a WhatsApp link for admin to contact a customer.
 */
export function adminContactCustomerLink(
  customerPhone: string,
  orderNumber: string
): string {
  const phone = customerPhone.replace(/[^0-9]/g, "");
  const formattedPhone = phone.startsWith("0")
    ? `94${phone.slice(1)}`
    : phone.startsWith("94")
      ? phone
      : `94${phone}`;

  return `${WHATSAPP_BASE}${formattedPhone}?text=${encodeURIComponent(
    `Hi, this is Kandyan Arts regarding your order ${orderNumber}.`
  )}`;
}

/**
 * Generate a WhatsApp link for cart items (post-checkout).
 */
export function cartSummaryLink(items: CartItem[]): string {
  let message = "Hi Kandyan Arts,\n\nI'm interested in ordering:\n";

  for (const item of items) {
    message += `\n• ${item.productName} (×${item.quantity})`;
    if (item.customizations.length > 0) {
      for (const c of item.customizations) {
        message += `\n  ${c.fieldLabel}: ${c.value}`;
      }
    }
  }

  return createWhatsAppLink(message);
}
