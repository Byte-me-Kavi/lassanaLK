import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { SendOrderWhatsApp } from "@/components/checkout/send-order-whatsapp";

// KA-20261209-3F2A (and older LLK- orders)
const ORDER_NUMBER = /^(KA|LLK)-\d{8}-[0-9A-F]{4}$/;

export default async function OrderConfirmedPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber: raw } = await params;
  const orderNumber = decodeURIComponent(raw).toUpperCase();
  if (!ORDER_NUMBER.test(orderNumber)) notFound();

  return (
    <div className="flex min-h-[70svh] items-start justify-center bg-brand-sand px-4 py-10 sm:items-center sm:py-16">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-[0_1px_2px_rgba(10,42,31,0.04)] sm:p-9">
        <CheckCircle2 className="h-10 w-10 text-brand-ink" strokeWidth={1.75} />

        <h1 className="mt-4 text-3xl sm:text-[2.1rem]">Order placed</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you. Your order number is{" "}
          <span className="font-semibold text-brand-ink whitespace-nowrap">{orderNumber}</span>.
        </p>

        <div className="mt-6 rounded-2xl bg-brand-sand/70 p-4 sm:p-5">
          <p className="font-semibold text-brand-ink">One last step</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/75">
            Send your order to us on WhatsApp so we can confirm the name and design with you before we start making it.
          </p>
          <div className="mt-4">
            <SendOrderWhatsApp orderNumber={orderNumber} />
          </div>
        </div>

        <h2 className="mt-7 text-lg">What happens next</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-brand-accent-deep">
          <li>We confirm the details with you on WhatsApp.</li>
          <li>Your order is made in 3 to 7 business days.</li>
          <li>The courier delivers it in 1 to 3 business days.</li>
          <li>You pay the courier in cash when it arrives.</li>
        </ol>

        <Link
          href="/"
          className="mt-7 inline-flex text-sm font-semibold text-brand-ink underline decoration-brand-accent underline-offset-4 hover:decoration-brand-ink"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
