## Add Payments Tab to Admin Dashboard

Adds a new **Payments** tab in `src/pages/AdminDashboard.tsx` that displays every M-PESA transaction recorded in the `payments` table, joined with booking and customer info.

### Changes

**1. `src/pages/AdminDashboard.tsx`**
- Add a `Payment` interface matching the `payments` table (id, amount, phone_number, status, mpesa_receipt_number, result_desc, transaction_date, created_at, booking_id, user_id).
- Add `payments` state and load it inside `fetchData()` via:
  ```ts
  supabase.from('payments').select('*, bookings(scheduled_date, service_categories(name)), profiles!inner(full_name)')
  ```
  (Falls back to two queries if the relational join isn't available — fetch payments, then map customer names from profiles by `user_id`.)
- Extend `Metrics` with `successfulPayments` and recompute `totalRevenue` from payments where `status = 'success'` (replaces the current bookings-based revenue calc, which is more accurate).
- Add a new `<TabsTrigger value="payments">Payments</TabsTrigger>` and matching `<TabsContent>` with a table showing:
  - Date (created_at, formatted)
  - Customer name
  - Service / Booking
  - Phone
  - Amount (KES)
  - Status (color-coded `<Badge>`: green=success, yellow=pending, red=failed)
  - M-PESA Receipt Number (or "—")
- Reuse `getStatusBadge` pattern; add success/failed/pending mappings if missing.
- Show a "No payments yet" empty state.

**2. RLS** — already in place: `Admins can view all payments` policy exists, no migration needed.

**3. Overview tab** — add a small "M-PESA Revenue" metric card sourced from successful payments.

### Out of scope
- No schema changes.
- No edits to edge functions (callback already updates payment rows).
- No refund/manual-status actions (read-only view).