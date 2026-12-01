import { z } from "zod";

export const fulfillmentChangeSchema = z.object({ orderId: z.uuid(), status: z.enum(["accepted", "delivered"]) });
export const priceChangeSchema = z.object({ productId: z.string().min(1).max(100), priceCents: z.number().int().min(1).max(10_000_000) });

/** Parses a user-typed amount like "12.50" into cents; returns null when invalid. */
export function parsePriceToCents(input: string): number | null {
  const value = input.trim().replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null;
  const cents = Math.round(Number(value) * 100);
  return cents >= 1 ? cents : null;
}
export const orderItemsSchema = z.array(z.object({ id: z.string(), name: z.string(), quantity: z.number().int().positive(), unit_price_cents: z.number().int().nonnegative() }));
export const fulfillmentLabels: Record<string, string> = { awaiting_acceptance: "Awaiting acceptance", accepted: "Accepted", delivered: "Delivered" };

export function requireAdmin(isAdmin: boolean) {
  if (!isAdmin) throw new Error("Admin access required.");
}

export function nextFulfillment(payment: string, fulfillment: string): "accepted" | "delivered" | null {
  if (payment !== "paid") return null;
  if (fulfillment === "awaiting_acceptance") return "accepted";
  if (fulfillment === "accepted") return "delivered";
  return null;
}