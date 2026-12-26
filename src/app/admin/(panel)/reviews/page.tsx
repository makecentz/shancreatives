import { Star } from "lucide-react";
import { addReview, deleteReview, setReviewPublished } from "@/app/admin/actions/reviews";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/header";
import { Card, DataTable, Field, PageIntro, Pill, adminInput } from "@/components/admin/ui";
import { requirePermission } from "@/lib/auth/session";
import { getAdminProducts } from "@/lib/data/admin";
import { getAdminReviews } from "@/lib/data/reviews";
import { isDemoMode } from "@/lib/env";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Reviews" };

const area = `${adminInput} h-auto py-2`;

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5 text-admin-pink" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={i < n ? "size-3.5 fill-current" : "size-3.5 opacity-30"} />)}
    </span>
  );
}

export default async function ReviewsPage() {
  await requirePermission("content.manage");
  const demo = isDemoMode();
  const [{ reviews, tableMissing }, products] = await Promise.all([getAdminReviews(), getAdminProducts()]);
  const realProducts = products.filter((p) => !p.isDemo);
  const today = new Date().toISOString().slice(0, 10);
  const live = reviews.filter((r) => r.isPublished).length;

  return (
    <div className="space-y-8">
      <AdminHeader title="Reviews" subtitle="Customer reviews shown on the homepage and product pages." />
      <PageIntro>
        Add reviews your customers have sent you (by message, email, or in person) with their permission. Until at least one review is showing, the homepage displays three placeholder cards labelled &ldquo;Sample review&rdquo;. They disappear as soon as you add a real one.
      </PageIntro>
      {tableMissing ? (
        <p className="rounded-xl border border-admin-danger/30 bg-admin-danger/5 p-4 text-sm text-admin-danger">
          The reviews table isn&rsquo;t set up in Supabase yet. Run <strong>reviews-setup.sql</strong> in the Supabase SQL editor, then refresh this page.
        </p>
      ) : null}
      <Card title="Add a review">
        <ActionForm action={addReview} submitLabel="Add review" disabled={demo || tableMissing}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Customer name" hint="First name and last initial is common"><input name="customer_name" required maxLength={80} className={adminInput} /></Field>
            <Field label="Location (optional)"><input name="customer_location" maxLength={80} placeholder="e.g. Atlanta, GA" className={adminInput} /></Field>
            <Field label="Rating">
              <select name="rating" defaultValue="5" className={adminInput}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}{"☆".repeat(5 - n)} ({n})</option>)}
              </select>
            </Field>
            <Field label="Date"><input name="reviewed_on" type="date" defaultValue={today} max={today} className={adminInput} /></Field>
            <Field label="Headline (optional)" className="sm:col-span-2"><input name="title" maxLength={120} placeholder="e.g. My daughter loves her doll" className={adminInput} /></Field>
            <Field label="Product (optional)" hint="Also shows the review on that product's page" className="sm:col-span-2">
              <select name="product_id" defaultValue="" className={adminInput}>
                <option value="">No specific product</option>
                {realProducts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Review" className="sm:col-span-2 lg:col-span-4"><textarea name="body" required maxLength={2000} rows={4} className={area} /></Field>
          </div>
        </ActionForm>
      </Card>
      <DataTable
        head={["Customer", "Rating", "Review", "Product", "Date", "Status", ""]}
        minWidth={900}
        empty={reviews.length ? false : demo ? "Reviews are stored in Supabase; none in demo mode." : "No reviews yet. The homepage is showing labelled sample reviews."}
      >
        {reviews.map((r) => (
          <tr key={r.id}>
            <td className="font-medium">{r.customerName}{r.customerLocation ? <span className="block text-xs font-normal text-admin-muted">{r.customerLocation}</span> : null}</td>
            <td><Stars n={r.rating} /></td>
            <td className="max-w-sm">{r.title ? <span className="block font-medium">{r.title}</span> : null}<span className="line-clamp-2 text-xs text-admin-muted">{r.body}</span></td>
            <td className="text-xs">{r.productName ?? "—"}</td>
            <td className="whitespace-nowrap text-xs">{formatDate(r.reviewedOn)}</td>
            <td><Pill tone={r.isPublished ? "green" : "gray"}>{r.isPublished ? "Showing" : "Hidden"}</Pill></td>
            <td>
              <div className="flex justify-end gap-2">
                <ActionForm action={setReviewPublished.bind(null, r.id)} submitLabel={r.isPublished ? "Hide" : "Show"} variant="outline" className="[&>div]:mt-0 [&_button]:h-8">
                  <input type="hidden" name="published" value={r.isPublished ? "false" : "true"} />
                </ActionForm>
                <ActionForm action={deleteReview.bind(null, r.id)} submitLabel="Delete" variant="danger" confirm={`Delete ${r.customerName}'s review? This can't be undone.`} className="[&>div]:mt-0 [&_button]:h-8" />
              </div>
            </td>
          </tr>
        ))}
      </DataTable>
      {live ? <p className="text-xs text-admin-muted">{live} review{live === 1 ? "" : "s"} showing on the store.</p> : null}
    </div>
  );
}
