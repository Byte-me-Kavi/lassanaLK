"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Truck, AlertCircle } from "lucide-react";

import { useCartStore } from "@/stores/cart-store";
import { checkoutFormSchema, type CheckoutFormValues } from "@/lib/validators/checkout";
import { SRI_LANKAN_DISTRICTS } from "@/lib/constants";
import citiesData from "@/lib/cities.json";
import { placedOrderKey, type PlacedOrderSummary } from "@/lib/whatsapp";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function CheckoutForm() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const citySuggestionsRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerWhatsapp: "",
      customerEmail: "",
      address: "",
      city: "",
      district: "" as any,
      postalCode: "",
      notes: "",
      codConfirmed: undefined, // ensure they have to check it
    },
  });

  const districtValue = watch("district");
  const cityValue = watch("city");
  const codConfirmed = watch("codConfirmed");

  // Handle click outside to close city suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (citySuggestionsRef.current && !citySuggestionsRef.current.contains(event.target as Node)) {
        setShowCitySuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const availableCities = useMemo(() => {
    if (!districtValue) return [];
    return (citiesData as Record<string, string[]>)[districtValue] || [];
  }, [districtValue]);

  const filteredCities = useMemo(() => {
    if (!cityValue) return availableCities;
    const lower = cityValue.toLowerCase();
    return availableCities.filter(c => c.toLowerCase().includes(lower));
  }, [availableCities, cityValue]);

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) {
      setError("Your cart is empty. Please add items before checking out.");
      return;
    }

    // Validate city against selected district
    const exactCity = availableCities.find(c => c.toLowerCase() === data.city.toLowerCase());
    if (!exactCity && availableCities.length > 0) {
      setError(`Please select a valid city from the suggestions for ${data.district}.`);
      return;
    }

    // Use the exact city case from our JSON if it matches (or keep the user's if districts/cities aren't fully mapped)
    if (exactCity) {
      data.city = exactCity;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Mock API call to create order
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: data,
          items: items,
        }),
      });

      if (!response.ok) {
        // The API explains what went wrong (e.g. an item ran out of stock)
        const body = await response.json().catch(() => null);
        setError(body?.error || "Something went wrong while placing your order. Please try again.");
        setIsSubmitting(false);
        return;
      }

      const result = await response.json();

      // Keep a summary in this tab so the confirmation page can prefill the WhatsApp message.
      // It never goes into the URL, so a guessed order number reveals nothing.
      const summary: PlacedOrderSummary = {
        orderNumber: result.orderNumber,
        items: items.map((item) => ({
          name: item.productName,
          quantity: item.quantity,
          customizations: item.customizations
            .filter((c) => c.value)
            .map((c) => ({ label: c.fieldLabel, value: String(c.value) })),
        })),
        subtotal: result.subtotal,
        deliveryFee: result.deliveryFee,
        total: result.total,
        customer: {
          name: data.customerName,
          phone: data.customerPhone,
          address: data.address,
          city: data.city,
          district: data.district,
          notes: data.notes || undefined,
        },
      };
      try {
        sessionStorage.setItem(placedOrderKey(result.orderNumber), JSON.stringify(summary));
      } catch {
        // Storage can be blocked; the page then sends the order number only
      }

      // Clear cart on success
      clearCart();
      
      // Redirect to confirmation page
      router.push(`/order-confirmed/${result.orderNumber}`);
      
    } catch (err) {
      setError("Something went wrong while placing your order. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:bg-white [&_[data-slot=input]]:px-4 [&_[data-slot=input]]:text-base [&_[data-slot=select-trigger]]:h-12 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-xl [&_[data-slot=select-trigger]]:bg-white [&_[data-slot=select-trigger]]:text-base [&_[data-slot=textarea]]:rounded-xl [&_[data-slot=textarea]]:bg-white [&_[data-slot=textarea]]:px-4 [&_[data-slot=textarea]]:text-base"
    >
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Customer Information */}
      <div className="space-y-6 pt-2">
        <h3 className="font-heading text-2xl font-semibold border-b border-border pb-4">
          Contact Details
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="customerName">Full Name *</Label>
            <Input id="customerName" {...register("customerName")} className={errors.customerName ? "border-red-500" : ""} />
            {errors.customerName && <p className="text-[13px] text-destructive">{errors.customerName.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="customerPhone">Phone Number *</Label>
            <Input id="customerPhone" {...register("customerPhone")} placeholder="07XXXXXXXX" className={errors.customerPhone ? "border-red-500" : ""} />
            {errors.customerPhone && <p className="text-[13px] text-destructive">{errors.customerPhone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerWhatsapp">WhatsApp Number (Optional)</Label>
            <Input id="customerWhatsapp" {...register("customerWhatsapp")} placeholder="Same as phone if left empty" />
            {errors.customerWhatsapp && <p className="text-[13px] text-destructive">{errors.customerWhatsapp.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="customerEmail">Email (Optional)</Label>
            <Input id="customerEmail" type="email" {...register("customerEmail")} placeholder="For order receipts" />
            {errors.customerEmail && <p className="text-[13px] text-destructive">{errors.customerEmail.message}</p>}
          </div>
        </div>
      </div>

      {/* Delivery Information */}
      <div className="space-y-6 pt-6">
        <h3 className="font-heading text-2xl font-semibold border-b border-border pb-4">
          Delivery Address
        </h3>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Street Address *</Label>
            <Input id="address" {...register("address")} placeholder="House number and street name" className={errors.address ? "border-red-500" : ""} />
            {errors.address && <p className="text-[13px] text-destructive">{errors.address.message}</p>}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <Label htmlFor="district">District *</Label>
              <Select 
                value={districtValue} 
                onValueChange={(val) => {
                  setValue("district", val as any, { shouldValidate: true });
                  setValue("city", "", { shouldValidate: true }); // Reset city when district changes
                }}
              >
                <SelectTrigger id="district" className={errors.district ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select District" />
                </SelectTrigger>
                <SelectContent>
                  {SRI_LANKAN_DISTRICTS.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.district && <p className="text-[13px] text-destructive">{errors.district.message}</p>}
            </div>

            <div className="space-y-2 relative" ref={citySuggestionsRef}>
              <Label htmlFor="city">City / Town *</Label>
              <Input 
                id="city" 
                {...register("city")} 
                autoComplete="off"
                onFocus={() => {
                  if (districtValue) setShowCitySuggestions(true);
                }}
                onChange={(e) => {
                  setValue("city", e.target.value, { shouldValidate: true });
                  setShowCitySuggestions(true);
                }}
                className={errors.city ? "border-red-500" : ""} 
                placeholder={districtValue ? "Type to search..." : "Select District first"}
                disabled={!districtValue}
              />
              {errors.city && <p className="text-[13px] text-destructive">{errors.city.message}</p>}
              
              {showCitySuggestions && filteredCities.length > 0 && (
                <ul className="absolute z-50 w-full bg-white border border-slate-200 rounded-lg mt-1 max-h-48 overflow-y-auto shadow-xl">
                  {filteredCities.map(c => (
                    <li 
                      key={c} 
                      className="px-4 py-3 hover:bg-brand-sand cursor-pointer text-sm text-foreground active:bg-brand-sand/80"
                      onClick={() => {
                        setValue("city", c, { shouldValidate: true });
                        setShowCitySuggestions(false);
                      }}
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="postalCode">Postal Code (Optional)</Label>
              <Input id="postalCode" {...register("postalCode")} />
              {errors.postalCode && <p className="text-[13px] text-destructive">{errors.postalCode.message}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Notes */}
      <div className="space-y-2 pt-6">
        <Label htmlFor="notes">Order Notes (Optional)</Label>
        <Textarea 
          id="notes" 
          {...register("notes")} 
          placeholder="Notes about your order, e.g. special notes for delivery." 
          className="resize-none h-24"
        />
      </div>

      {/* COD Confirmation */}
      <div className="rounded-2xl border-2 border-brand-ink/10 bg-white p-6 space-y-4 mt-8 shadow-sm">
        <div className="flex items-start space-x-3">
          <Checkbox 
            id="codConfirmed" 
            // Always a boolean, so Base UI keeps it controlled from the first render
            checked={codConfirmed === true}
            onCheckedChange={(checked) => setValue("codConfirmed", checked === true ? true : undefined as any, { shouldValidate: true })}
            className="mt-1 h-5 w-5 rounded-md border-2 border-brand-ink/40 data-checked:bg-brand-ink data-checked:border-brand-ink"
          />
          <div className="space-y-1.5 leading-none">
            <Label 
              htmlFor="codConfirmed" 
              className="text-base font-bold text-foreground cursor-pointer"
            >
              Confirm Cash on Delivery Order *
            </Label>
            <p className="text-sm text-muted-foreground leading-relaxed">
              By checking this, you agree to pay the total amount in cash to the courier upon delivery of your items.
            </p>
          </div>
        </div>
        {errors.codConfirmed && <p className="text-[13px] text-destructive font-medium pl-8">{errors.codConfirmed.message}</p>}
      </div>

      <div className="pt-6 pb-10">
        <Button 
          type="submit" 
          size="lg" 
          disabled={isSubmitting || items.length === 0}
          className="press h-14 w-full rounded-full bg-brand-ink text-base font-semibold shadow-[0_14px_30px_-14px_rgba(10,42,31,0.7)] hover:bg-brand-ink-soft"
        >
          {isSubmitting ? "Placing your order…" : "Place order, pay on delivery"}
          {!isSubmitting && <Truck className="ml-2 h-5 w-5" />}
        </Button>
      </div>
    </form>
  );
}
