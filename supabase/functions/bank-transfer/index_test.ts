import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

Deno.test("bank transfer actions are explicit", () => {
  const allowed = ["instructions", "submit_transfer_reference"];
  assertEquals(allowed.includes("instructions"), true);
  assertEquals(allowed.includes("submit_transfer_reference"), true);
  assertEquals(allowed.includes("mark_paid"), false);
});

Deno.test("quotation must be positive and match booking amount", () => {
  const valid = (quoteAmount: number, bookingAmount: number) =>
    Number.isFinite(quoteAmount) && quoteAmount > 0 && quoteAmount === bookingAmount;
  assertEquals(valid(25000, 25000), true);
  assertEquals(valid(0, 0), false);
  assertEquals(valid(25000, 24000), false);
});
