import { NextResponse } from "next/server";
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

    // Calculate total dynamically if we want, but trusting client for now for simplicity
    // or calculate from DB items in a real app.
    let subtotal = 0;
    for (const item of validatedData.items) {
      // NOTE: In production, fetch price from DB here.
      // We will trust the client provided quantity and price for now.
      // Wait, client payload didn't send price, so we MUST fetch from DB.
    }

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, "0");
    const orderNumber = `KA-${dateStr}-${randomHex}`;

    // Server-only service client: guests may not read orders or update stock under RLS,
    // so the anon client failed on insert().select() and silently skipped stock updates.
    // Input is validated above and prices come from the database, never the client.
    // 1. Fetch product prices from DB
    const productIds = validatedData.items.map(i => i.productId);
    const { data: products } = await supabase.from("products").select("id, price, name, stock_quantity, delivery_fee").in("id", productIds);
    
    let calculatedSubtotal = 0;
    
    // Check stock and calculate total
    for (const item of validatedData.items) {
      const dbProduct = products?.find((p: any) => p.id === item.productId);
      if (!dbProduct) throw new OrderProblem("One of the items in your cart is no longer available. Please remove it and try again.");
      if (dbProduct.stock_quantity < item.quantity) {
        throw new OrderProblem(
          dbProduct.stock_quantity > 0
            ? `Only ${dbProduct.stock_quantity} of "${dbProduct.name}" left. Please lower the quantity.`
            : `"${dbProduct.name}" is out of stock. Please remove it from your cart.`
        );
      }
      calculatedSubtotal += (dbProduct.price * item.quantity);
    }

    // Delivery is charged once per order (see lib/delivery.ts), using the DB fees, not the client's
    const { fee: deliveryFee } = quoteDelivery(
      validatedData.items.map((item) => products?.find((p) => p.id === item.productId)?.delivery_fee)
    );
    
    const total = calculatedSubtotal + deliveryFee;

    // 2. Insert Order
    const { data: orderData, error: orderError } = await supabase.from("orders").insert({
      order_number: orderNumber,
      customer_name: validatedData.customer.customerName,
      customer_phone: validatedData.customer.customerPhone,
      customer_whatsapp: validatedData.customer.customerWhatsapp || null,
      customer_email: validatedData.customer.customerEmail || null,
      address: validatedData.customer.address,
      city: validatedData.customer.city,
      district: validatedData.customer.district,
      postal_code: validatedData.customer.postalCode || null,
      subtotal: calculatedSubtotal,
      delivery_fee: deliveryFee,
      total: total,
      payment_method: 'COD',
      status: 'PENDING',
      notes: validatedData.customer.notes || null,
    }).select().single();

    if (orderError) throw orderError;
    createdOrderId = orderData.id;

    // 3. Insert Order Items & Deduct Stock
    const productDescriptions: string[] = [];
    for (const item of validatedData.items) {
      const dbProduct = products?.find((p: any) => p.id === item.productId);
      
      // Build description for COD system
      let itemDesc = `${dbProduct?.name || "Unknown"} x${item.quantity}`;
      if (item.customizations && item.customizations.length > 0) {
        const customParts = item.customizations.map(c => `${c.fieldLabel}: ${c.value}`);
        itemDesc += ` (${customParts.join(", ")})`;
      }
      productDescriptions.push(itemDesc);

      const { data: orderItemData, error: itemError } = await supabase.from("order_items").insert({
        order_id: orderData.id,
        product_id: item.productId,
        product_name: dbProduct?.name || "Unknown",
        price: dbProduct?.price || 0,
        quantity: item.quantity,
        total: (dbProduct?.price || 0) * item.quantity
      }).select().single();
      
      if (itemError) throw itemError;

      // 4. Insert Customizations
      if (item.customizations && item.customizations.length > 0) {
        const customizationsToInsert = item.customizations.map(c => ({
          order_item_id: orderItemData.id,
          field_name: c.fieldName,
          field_label: c.fieldLabel,
          value: c.value
        }));
        const { error: customError } = await supabase.from("order_item_customizations").insert(customizationsToInsert);
        if (customError) throw customError;
      }

      // Deduct stock
      await supabase.from("products").update({
        stock_quantity: (dbProduct?.stock_quantity || 0) - item.quantity
      }).eq("id", item.productId);
    }

    // =========================================================
    // 5. Create order in COD Order Management System
    // =========================================================
    // The COD system auto-assigns waybill numbers via a DB trigger.
    // We insert the order there and get back the waybill_id.
    // This is non-blocking — if it fails, the main order still succeeds.
    // =========================================================
    let waybillId: number | null = null;
    try {
      const codSupabase = createCodClient();

      // Build the full delivery address for the COD system
      const fullAddress = [
        validatedData.customer.address,
        validatedData.customer.city,
        validatedData.customer.district,
        validatedData.customer.postalCode,
      ].filter(Boolean).join(", ");

      // Insert order into COD system — waybill_id is auto-assigned by trigger
      const { data: codOrder, error: codError } = await codSupabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          receiver_name: validatedData.customer.customerName,
          delivery_address: fullAddress,
          district_name: validatedData.customer.district,
          city: validatedData.customer.city,
          receiver_phone: validatedData.customer.customerPhone,
          cod: total,
          description: productDescriptions.join(" | "),
          actual_value: calculatedSubtotal,
          manager_id: "61bd052f-c02e-455d-87f8-8c0a9545c145" // Specific manager for automated Kandyan Arts orders
        })
        .select("waybill_id")
        .single();

      if (codError) {
        console.error("[COD Integration] Failed to create COD order:", codError);
      } else {
        waybillId = codOrder?.waybill_id ?? null;
        console.log(`[COD Integration] Order ${orderNumber} created with waybill: ${waybillId}`);

        // Update the Kandyan Arts order with the waybill ID for reference
        if (waybillId) {
          await supabase
            .from("orders")
            .update({ waybill_id: waybillId })
            .eq("id", orderData.id);
        }
      }
    } catch (codErr) {
      // Log but don't fail the main order
      console.error("[COD Integration] Error:", codErr);
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      orderId: orderData.id,
      waybillId,
      // Server-calculated amounts, so the WhatsApp summary shows what the customer will actually pay
      subtotal: calculatedSubtotal,
      deliveryFee,
      total,
      message: "Order placed successfully"
    }, { headers: corsHeaders });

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

