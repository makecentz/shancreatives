"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ActionError, audit, guard, run, type ActionResult } from "@/lib/admin/actions-core";

const opt = (max: number) => z.string().trim().max(max).transform((s) => s || null);

const reviewSchema = z.object({
  customer_name: z.string().trim().min(1, "Enter the customer's name.").max(80),
  customer_location: opt(80),
  rating: z.coerce.number().int().min(1).max(5),
  title: opt(120),
  body: z.string().trim().min(1, "Enter the review text.").max(2000),
  product_id: z.string().trim().transform((s) => s || null).pipe(z.uuid().nullable()),
  reviewed_on: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.").optional().or(z.literal("").transform(() => undefined)),
});

function refresh() {
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}

export async function addReview(form: FormData): Promise<ActionResult> {
  return run(async () => {
    const { session, db } = await guard("content.manage");
    const parsed = reviewSchema.safeParse(Object.fromEntries(["customer_name", "customer_location", "rating", "title", "body", "product_id", "reviewed_on"].map((k) => [k, String(form.get(k) ?? "")])));
    if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? "Check the form.");
    const { reviewed_on, ...rest } = parsed.data;
    const row = { ...rest, ...(reviewed_on ? { reviewed_on } : {}), is_published: true, created_by: session.userId };
    const { data, error } = await db.from("reviews").insert(row).select("id").single();
    if (error) throw new ActionError(error.code === "42P01" ? "The reviews table isn't set up yet. Run reviews-setup.sql in Supabase first." : error.message);
    await audit(session, "review.create", "review", data.id, null, row);
    refresh();
    return { ok: true, message: "Review added to the store", id: data.id };
  });
}

export async function setReviewPublished(id: string, form: FormData): Promise<ActionResult> {
  return run(async () => {
    const { session, db } = await guard("content.manage");
    const published = form.get("published") === "true";
    const { error } = await db.from("reviews").update({ is_published: published }).eq("id", id);
    if (error) throw new ActionError(error.message);
    await audit(session, published ? "review.show" : "review.hide", "review", id);
    refresh();
    return { ok: true, message: published ? "Showing on the store" : "Hidden from the store" };
  });
}

export async function deleteReview(id: string): Promise<ActionResult> {
  return run(async () => {
    const { session, db } = await guard("content.manage");
    const { data: before, error } = await db.from("reviews").delete().eq("id", id).select().maybeSingle();
    if (error) throw new ActionError(error.message);
    if (!before) throw new ActionError("That review was already deleted.");
    await audit(session, "review.delete", "review", id, before);
    refresh();
    return { ok: true, message: "Review deleted" };
  });
}
