# MyMeal system design

Verified campus meal prices for students, with vendor and administrator tools to keep them accurate.

## 1. Roles and access

| Capability | Student | Vendor | Admin |
|---|---|---|---|
| Self sign-up | Yes, active at once | Yes, needs admin approval | No, invite only |
| Browse verified meals, budget filter, health tags | Yes | | View all |
| Smart swap ("Same price, healthier") | Yes | | |
| Order card, report wrong price | Yes | | |
| Stall profile, menu items, mark unavailable | | Own stall only | All |
| Submit item for verification | | Yes | |
| Approve or reject items, price report inbox, overdue dashboard | | | Yes |
| Approve vendors, add or deactivate stalls | | | Yes |
| Audit log | | | Yes |

Account status: `pending` (vendor awaiting approval), `approved`, `rejected`, `deactivated`. Only `approved` accounts can sign in.

## 2. Auth flow (built)

- `index.html`: pick a role.
- `signin.html?role=`: email and password. Role tabs switch the account type. Admin shows no sign-up link.
- `signup.html?role=student|vendor`: vendor form adds stall name and location. Vendor submits a request and sees "Request sent". Student is signed in and sent to Explore.
- After sign-in the user goes to the role home: `explore.html` (student), `vendor.html`, `admin.html`.
- Pages declare `data-require-role`. A wrong or missing session redirects to sign-in or to the user's own home.
- Errors use one message for unknown email and wrong password.

The prototype stores accounts in `localStorage` (SHA-256 of email and password). For production move this to a server: salted slow hash (argon2 or bcrypt), HTTP-only session cookie, rate limiting on sign-in, email verification for students, invite links for admins.

## 3. Screen map

Student (bottom nav: Explore, Swap, My Order)
- Explore: budget chips (RM3, RM5, RM8, custom), health tag filter, meal cards with photo, item, stall, price, "Last verified" date, Order Card button, Report price.
- Swap: enter usual item and price, list of same-price options with health tags.
- Order card: stall name, exact item, price, large text to show the seller.
- Report price: one tap, optional note, goes to the admin inbox.

Vendor
- Dashboard: items by status (Pending, Verified, Rejected).
- Stall profile: name, location, opening hours.
- Item form: name, price, photo, health tags.
- Item detail: status, admin rejection reason, resubmit, "Unavailable today" toggle.

Admin
- Verification queue: approve or reject with a reason.
- Price reports: confirm (item returns to the vendor for repricing) or dismiss.
- Overdue: items not verified in 30 days.
- Stalls and vendors: approve vendor accounts, add or deactivate stalls.
- Audit log: who, what, when.

## 4. Data model

| Table | Key fields |
|---|---|
| users | id, role, name, email, password_hash, status, created_at |
| stalls | id, vendor_id, name, location, opening_hours, active |
| menu_items | id, stall_id, name, price_cents, photo_url, available, status, rejection_reason, last_verified_at |
| item_tags | item_id, tag (Protein, Vegetables, Balanced, ...) |
| price_reports | id, item_id, student_id, note, status (open, confirmed, dismissed), created_at |
| audit_log | id, actor_id, action, entity, entity_id, before, after, created_at |

Item status flow: `pending` -> `verified` or `rejected` -> vendor edits -> `pending`. Any price edit on a verified item returns it to `pending` and hides the old price from students until re-verified. Students only see items where `status = verified` and `available = true`.

## 5. Rules

- Budget filter: `price_cents <= limit`. Custom limit accepts RM0.50 to RM50.
- Smart swap: same price (exact match, optionally within RM0.20), verified, with at least one health tag the usual item lacks.
- "Last verified" is shown as a date and flagged internally after 30 days.
- Every state change (approve, reject, price edit, deactivate) writes an audit entry.
- Wording: "Under RM5", "Smart picks". Never "cheap" or "poor".

## 6. Suggested API

```
POST /auth/signin            POST /auth/signup        POST /auth/signout
GET  /meals?max=5&tag=       GET  /swaps?price=4.00&item=
POST /reports                (student)
GET/POST/PATCH /vendor/items (vendor, own stall only)
GET  /admin/queue            POST /admin/items/:id/approve|reject
GET  /admin/reports          POST /admin/reports/:id/confirm|dismiss
GET  /admin/overdue          GET  /admin/audit
POST /admin/vendors/:id/approve|reject    PATCH /admin/stalls/:id
```

Authorization is enforced on the server by role and by stall ownership. Client checks are only for navigation.

## 7. Build order

1. Auth and role shell (done).
2. Data layer and student Explore, budget filter, tags, verified label.
3. Vendor menu and submission, admin verification queue (the core loop).
4. Order card, report price, price report inbox.
5. Swap, overdue dashboard, stall management, audit log.
