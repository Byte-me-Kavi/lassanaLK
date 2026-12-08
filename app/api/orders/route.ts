import { after, NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validators/checkout";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCodClient } from "@/lib/supabase/cod-client";
import { quoteDelivery } from "@/lib/delivery";

const ALLOWED_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/** A problem the customer can fix (shown to them as-is). */
class OrderProblem extends Error {}

export async function POST(req: Request) {
  // Set once the order row exists, so a failure afterwards can remove the half-made order
  let createdOrderId: string | null = null;
  const supabase = createAdminClient();
  try {
    const body = await req.json();
    
    // Validate request body
    const validatedData = createOrderSchema.parse(body);

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, "0");
    const orderNumber = `KA-${dateStr}-${randomHex}`;

    // Server-only service client: guests may not read orders or update stock under RLS.
    // Input is validated above and prices come from the database, never the client.
    //
    // Speed: the customer waits for 4 database round trips only
    //   products -> order -> items -> (customizations + stock, in parallel)
    // and the courier COD order is created after the response is sent.

    // 1. Prices and stock from the DB
    const productIds = [...new Set(validatedData.items.map((i) => i.productId))];
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, price, name, stock_quantity, delivery_fee")
      .in("id", productIds);
    if (productsError) throw productsError;
    const productById = new Map((products ?? []).map((p) => [p.id, p]));

    // The same product can be in the cart twice (different names), so check stock per product
    const qtyByProduct = new Map<string, number>();
    for (const item of validatedData.items) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
    }

    let calculatedSubtotal = 0;
    for (const item of validatedData.items) {
      const dbProduct = productById.get(item.productId);
      if (!dbProduct) throw new OrderProblem("One of the items in your cart is no longer available. Please remove it and try again.");
      calculatedSubtotal += dbProduct.price * item.quantity;
    }
    for (const [productId, qty] of qtyByProduct) {
      const dbProduct = productById.get(productId)!;
      if (dbProduct.stock_quantity < qty) {
        throw new OrderProblem(
          dbProduct.stock_quantity > 0
            ? `Only ${dbProduct.stock_quantity} of "${dbProduct.name}" left. Please lower the quantity.`
            : `"${dbProduct.name}" is out of stock. Please remove it from your cart.`
        );
      }
    }

    // Delivery is charged once per order (see lib/delivery.ts), using the DB fees, not the client's
    const { fee: deliveryFee } = quoteDelivery(
      validatedData.items.map((item) => productById.get(item.productId)?.delivery_fee)
    );
    const total = calculatedSubtotal + deliveryFee;
    const { customer } = validatedData;

    // 2. The order
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: customer.customerName,
        customer_phone: customer.customerPhone,
        customer_whatsapp: customer.customerWhatsapp || null,
        customer_email: customer.customerEmail || null,
        address: customer.address,
        city: customer.city,
        district: customer.district,
        postal_code: customer.postalCode || null,
        subtotal: calculatedSubtotal,
        delivery_fee: deliveryFee,
        total,
        payment_method: "COD",
        status: "PENDING",
        notes: customer.notes || null,
      })
      .select("id")
      .single();
    if (orderError) throw orderError;
    const orderId: string = orderData.id;
    createdOrderId = orderId;

    // 3. All items in one insert. Their ids are made here so the customizations can be
    //    linked without reading the items back.
    const itemRows = validatedData.items.map((item) => {
      const dbProduct = productById.get(item.productId)!;
      return {
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: item.productId,
        product_name: dbProduct.name,
        price: dbProduct.price,
        quantity: item.quantity,
        total: dbProduct.price * item.quantity,
      };
    });
    const { error: itemsError } = await supabase.from("order_items").insert(itemRows);
    if (itemsError) throw itemsError;

    // 4. Customizations (one insert) and stock (one update per product), in parallel
    const customizationRows = validatedData.items.flatMap((item, i) =>
      item.customizations.map((c) => ({
        order_item_id: itemRows[i].id,
        field_name: c.fieldName,
        field_label: c.fieldLabel,
        value: c.value,
      }))
    );
    const [customResult, ...stockResults] = await Promise.all([
      customizationRows.length
        ? supabase.from("order_item_customizations").insert(customizationRows)
        : Promise.resolve({ error: null }),
      ...[...qtyByProduct].map(([productId, qty]) =>
        supabase
          .from("products")
          .update({ stock_quantity: productById.get(productId)!.stock_quantity - qty })
          .eq("id", productId)
      ),
    ]);
    if (customResult.error) throw customResult.error;
    for (const r of stockResults) {
      // The order is complete without it; log so stock can be corrected by hand
      if (r.error) console.error(`[Stock] Update failed for order ${orderNumber}: ${r.error.message}`);
    }

    // 5. Courier COD order, after the response is sent (the customer doesn't need the waybill).
    //    The COD system assigns the waybill number through a DB trigger.
    const description = validatedData.items
      .map((item) => {
        let desc = `${productById.get(item.productId)!.name} x${item.quantity}`;
        if (item.customizations.length) {
          desc += ` (${item.customizations.map((c) => `${c.fieldLabel}: ${c.value}`).join(", ")})`;
        }
        return desc;
      })
      .join(" | ");
    after(async () => {
      try {
        const codSupabase = createCodClient();
        const fullAddress = [customer.address, customer.city, customer.district, customer.postalCode]
          .filter(Boolean)
          .join(", ");

        const { data: codOrder, error: codError } = await codSupabase
          .from("orders")
          .insert({
            order_number: orderNumber,
            receiver_name: customer.customerName,
            delivery_address: fullAddress,
            district_name: customer.district,
            city: customer.city,
            receiver_phone: customer.customerPhone,
            cod: total,
            description,
            actual_value: calculatedSubtotal,
            manager_id: "61bd052f-c02e-455d-87f8-8c0a9545c145", // Specific manager for automated Kandyan Arts orders
          })
          .select("waybill_id")
          .single();

        if (codError) {
          console.error(`[COD Integration] Failed to create COD order ${orderNumber}: ${codError.message}`);
          return;
        }
        const waybillId = codOrder?.waybill_id ?? null;
        console.log(`[COD Integration] Order ${orderNumber} created with waybill: ${waybillId}`);
        if (waybillId) {
          await supabase.from("orders").update({ waybill_id: waybillId }).eq("id", orderId);
        }
      } catch (codErr) {
        console.error(`[COD Integration] Error for ${orderNumber}:`, codErr);
      }
    });

    return NextResponse.json(
      {
        success: true,
        orderNumber,
        orderId,
        // Server-calculated amounts, so the WhatsApp summary shows what the customer will actually pay
        subtotal: calculatedSubtotal,
        deliveryFee,
        total,
        message: "Order placed successfully",
      },
      { headers: corsHeaders }
    );

  } catch (error) {
    // Errors from Supabase are plain objects and Error fields are not enumerable: log them explicitly
    const e = error as { message?: string; code?: string; details?: string; hint?: string };
    console.error(
      `Order creation failed: ${e?.message ?? String(error)}` +
        (e?.code ? ` [${e.code}]` : "") +
        (e?.details ? ` ${e.details}` : "") +
        (e?.hint ? ` (hint: ${e.hint})` : "")
    );

    if (createdOrderId) {
      // Don't leave a half-made order behind; its items and customizations cascade
      await supabase.from("orders").delete().eq("id", createdOrderId);
    }

    const isProblem = error instanceof OrderProblem;
    const isInvalid = (error as { name?: string })?.name === "ZodError";
    return NextResponse.json(
      {
        error: isProblem
          ? (error as Error).message
          : isInvalid
            ? "Some of your details look incorrect. Please check the form and try again."
            : "We couldn't place your order. Please try again, or order on WhatsApp.",
      },
      { status: isProblem ? 409 : isInvalid ? 400 : 500, headers: corsHeaders }
    );
  }
}

