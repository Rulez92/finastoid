# FINASTO™ Partner Platform

Coffee & tea from Indonesia. This app runs the FINASTO partner programme: an **admin panel**, a **Brand Promoter** (affiliate) portal and a **Brand Associate** (stockist) portal, on Next.js and Supabase.

---

## 1. IMPORTANT: naming convention (read first)

The client renamed "Stockist" to **Associate** after the backend was built. The backend was deliberately **not** renamed.

| Concept | UI / URL / emails | Code, database, roles |
|---|---|---|
| Brand Associate | **Associate**, `/associate` | `stockist` |
| Brand Promoter | **Affiliate / Brand Promoter**, `/affiliate` | `affiliate` |
| Admin | **Admin**, secret login URL | `admin` |

Rules:
- Tables (`stockists`, `stockist_requests`, `stockist_commissions`, ...), columns (`stockist_id`), RPCs (`my_stockist_*`, `approve_stockist_request`), the role value `stockist` in `app_metadata.role`, and component names (`StockistShell`, `stockistNav`) keep the `stockist` name.
- Only user-facing text and URLs say "Associate".
- Do **not** rename database objects. It would risk breaking RLS policies, triggers, functions and live sessions, with no benefit to users. If a rename is ever needed, do it as a planned migration with views or aliases.
- Recommended: keep display labels in one file, for example `lib/labels.ts` with `ROLE_LABEL.stockist = "Associate"`.

---

## 2. Tech stack

- **Next.js** (App Router, server components, server actions), TypeScript
- **Supabase**: Postgres, Auth, Storage, Row Level Security (RLS)
- **Ant Design** (forms, tables, pickers), **Tailwind CSS** (brand theme tokens `aff-*`)
- **recharts** (charts), **motion** (animation), **lucide-react** (icons)
- **zod** + **react-hook-form** (validation), **libphonenumber-js** (phones), **dayjs**
- **Resend** (password reset email). Supabase Auth sends the invite email.

---

## 3. Roles and portals

| Role | Portal | Home |
|---|---|---|
| `admin` | Admin panel | `/admin` (login at a secret path) |
| `affiliate` | Brand Promoter dashboard | `/affiliate` |
| `stockist` | Brand Associate dashboard | `/associate` |

- The role lives in `auth.users.raw_app_meta_data.role` (server-set, not user-editable). It is read from the JWT.
- `lib/auth/roles.ts` maps roles to home paths. `roleHome.stockist = "/associate"`.
- `requireRole(role)` (`lib/auth/server.ts`) guards every layout, page and server action. The admin role can also require MFA.
- Middleware (`updateSession`) protects `/admin`, `/affiliate`, `/associate`. Unauthenticated admin requests get a plain 404 so the admin login is never revealed. Others go to `/sign-in?next=...`.
- `profiles.status` must be `'active'` to sign in. Make sure the column default is `'active'`.

---

## 4. Environment variables

Create `.env.local` (never commit it):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only, never NEXT_PUBLIC_
NEXT_PUBLIC_SITE_URL=           # e.g. https://www.finasto.id (no trailing slash)
RESEND_API_KEY=
RESEND_FROM_EMAIL=              # e.g. Finasto <noreply@finasto.id>, on a verified Resend domain
ADMIN_LOGIN_PATH=               # secret admin login path, server only, e.g. /your-secret-path
ENFORCE_ADMIN_MFA=false         # set to true once admin devices are enrolled
```

On Vercel add the same variables under Settings, Environment Variables, then **redeploy**.

---

## 5. Running locally

```bash
npm install
npm run dev
```

If a folder rename or route change behaves oddly, stop the dev server, delete `.next`, and start again. Keeping the project inside OneDrive can lock folders; a path like `C:\dev\finasto` avoids that.

---

## 6. Authentication flows

**Sign in:** `signInAction` (`lib/auth/actions.ts`). Admin and user portals are separate. The admin portal only works when the request comes from `ADMIN_LOGIN_PATH`. Each login page accepts only its own kind of account.

**Invites:** the admin creates an affiliate or stockist, then the server calls `auth.admin.inviteUserByEmail` with `data: { name, role }`.
- `role: "affiliate"` shows **Brand Promoter** in the email, `role: "stockist"` shows **Brand Associate**.
- The email template is set in Supabase Dashboard, Authentication, Email Templates, **Invite user**.
- The `data.role` value is for display only. Access comes from `app_metadata.role`, set server-side.
- Invite links open `/auth/accept`.

**Password reset:** `requestResetAction` (`lib/auth/password-actions.ts`) does **not** use Supabase's reset email. It calls `admin.auth.admin.generateLink({ type: "recovery" })` and sends a branded email through the **Resend API**.
- The link opens `/auth/confirm?token_hash=...&type=recovery`, which runs `verifyOtp`, then redirects to `/reset-password`.
- The response is the same whether or not the email exists (prevents account enumeration).
- Debug with the `[reset]` lines in the server logs. The Supabase "Reset password" template is not used.
- After a reset, admins are redirected to `ADMIN_LOGIN_PATH`. Others go to `/sign-in`.

---

## 7. Database notes

All business tables live in the `public` schema. Main groups:

- **People:** `profiles`, `admin_users`, `affiliates`, `stockists`, bank detail tables
- **Requests and history:** `stockist_requests`, `affiliate_stockist_history`
- **Commerce:** `products`, `product_variants`, `product_images`, `orders`, `order_items`
- **Money:** `payout_requests`, `payout_adjustments`, `stockist_commissions`, `stockist_payout_*`, `associate_*` tables, commission tiers
- **Other:** notifications, announcements, promotions, settings

Key rules and behaviours:

- **Soft delete.** Deleting an affiliate or stockist in the admin panel only sets `status = 'deleted'`. Rows, `profiles` and `auth.users` stay, so orders, payouts and commissions keep working. Many foreign keys are `RESTRICT` on purpose.
- **USD only.** All money is stored and shown in USD. Currency selector and currency rates are not used. Currency columns default to `'USD'`.
- **One email, one account.** Triggers block the same email being used across admin, affiliate and stockist (`block_duplicate_email` on `affiliates` and `stockists`, and `block_request_for_registered_email` on `stockist_requests`). Existing affiliates can still be requested for assignment.
- **Protected fields.** `protect_affiliate_admin_fields()` stops non-admins changing status, stockist, email, notes, commission, referral code or discount. Profile fields lock after first save unless `app.affiliate_profile_lock` is `'on'` (used by `complete_affiliate_profile`).
- **Request approval.** `approve_stockist_request` creates or reassigns the affiliate and must copy `affiliate_phone` into `affiliates.phone`.
- **Dashboards.** `my_dashboard_stats` (affiliate) and `my_stockist_commission_dashboard` (associate) accept `p_range` (`7d`, `30d`, `90d`, `last_month`, `12m`, `custom`) plus `p_from` and `p_to` for custom ranges (max 366 days, no future dates, UTC).
- **RLS** is enabled on tables. Server code uses the cookie client so RLS applies. The service-role client (`lib/supabase/admin.ts`) is used only for Auth Admin calls and must never be imported in client code.

### Clearing test data

`TRUNCATE ... RESTART IDENTITY CASCADE` bypasses row triggers and the `RESTRICT` foreign keys. Never run it on a database with real data. Storage files (avatars, announcement files) are not removed by SQL; delete them in Dashboard, Storage.

---

## 8. Project structure (main parts)

```
app/
  admin/                     admin panel
  affiliate/                 Brand Promoter portal
  associate/                 Brand Associate portal (role: stockist)
  auth/confirm, auth/accept  email link handlers
  sign-in, forgot-password, reset-password
components/
  admin/  affiliate/  associate/  ui/ (phone-input, country-select, flag)
lib/
  auth/        roles.ts, server.ts, actions.ts, password-actions.ts
  admin/       affiliate-actions.ts, stockist-actions.ts, queries
  affiliate/   settings, dashboard, dashboard-ranges.ts
  stockist/    dashboard-queries.ts, requests, settings
  supabase/    server.ts, admin.ts, middleware helper
```

---

## 9. Security checklist

- [ ] `SUPABASE_SERVICE_ROLE_KEY` only on the server, never `NEXT_PUBLIC_`
- [ ] `ADMIN_LOGIN_PATH` is not linked anywhere public, not in `robots.txt`, not in the sitemap, and the page has `noindex`
- [ ] RLS enabled on every table, with admin-only write policies via `is_admin()`
- [ ] Admin MFA enrolled, then `ENFORCE_ADMIN_MFA=true`
- [ ] Redirect URLs allow-listed in Supabase, Authentication, URL Configuration
- [ ] Resend domain verified and `RESEND_FROM_EMAIL` on that domain
- [ ] Daily backups or PITR enabled
- [ ] Testing done on a separate staging project, not production

---

## 10. Pre-launch test list

- [ ] Sign in as admin (secret URL), affiliate and associate
- [ ] Invite one affiliate and one associate; check the email wording (Brand Promoter and Brand Associate)
- [ ] Forgot password for each role, including admin
- [ ] Associate requests an affiliate: own email, admin email and an existing associate email are rejected
- [ ] Admin approves a request; phone and name appear in the affiliate row and Settings
- [ ] Custom date range on both dashboards
- [ ] Notifications bell works for both roles
- [ ] Search the code for old `/stockist` paths (links, redirects, `revalidatePath`, notification links)

---

## 11. Known gotchas

- Settings gate: `stockist-shell.tsx` shows "Complete your profile" until phone and country are saved; its path checks must use `/associate/settings`.
- `stockist-nav.ts` hrefs must all start with `/associate`.
- Indonesia (`ID`) is excluded from the country and phone-code lists in `country-select.tsx`.
- The affiliate "Name" field is a full name (2 to 60 characters), not a username.
- Remove any leftover "TEMP DIAGNOSTIC" code from `affiliate-actions.ts` (it sends a real email).
- Use stable asset URLs in email templates (for example `https://www.finasto.id/brand/finasto-logo.png`), not `_next/image` links that contain a deployment id.

---

## 12. Conventions for future developers

- New backend features keep the `stockist` naming; add UI text as "Associate".
- Validate all inputs with zod on the server, even if the client already validated.
- Every server action starts with `requireRole(...)`.
- Never trust `user_metadata` for access decisions; use `app_metadata`.
- Prefer soft delete for anything referenced by orders, payouts or commissions.