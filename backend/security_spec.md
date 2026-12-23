# AGRINEX Firestore Security Specification

## 1. Data Invariants
- Every document in `users`, `orders`, `meetings`, and `leads` must belong to a verified authenticated UID (`request.auth.token.email_verified == true` and `userId/uid == request.auth.uid`), except authorized admin reads/updates (`Agrinex.support1@gmail.com` with `email_verified == true` or explicit `/admins/{uid}` document).
- Private collections (`users`, `orders`, `meetings`, `leads`, `admins`) are readable only by the document owner or an admin: `get`/`list` are denied to every other authenticated user. `/admins/{uid}` is readable by that admin or another admin, listable by admins only, and never writable from clients.
- Users cannot self-assign `isAdmin: true` or `verified: true` on `users/{uid}` create or update.
- `orders` must start in `status: 'pending'` with `paymentMethod: 'cash_on_delivery'` and cannot skip states; once `delivered` or `cancelled`, non-admins cannot mutate the order.
- `meetings` must start in `status: 'scheduled'`; once `completed` or `cancelled`, non-admins cannot mutate the meeting.
- Public collections (`products`, `projects`, `articles`) allow public reads (`get`, `list`) and strictly restrict `create`, `update`, `delete` to verified Admin.
- All document IDs are checked with `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars), and all strings/lists enforce explicit `.size()` upper bounds and `request.time` timestamp integrity.

## 2. Adversarial "Dirty Dozen" Attack Payloads
1. Unauthenticated write to `products/fake_prod` -> PERMISSION_DENIED.
2. Verified non-admin user attempts `isAdmin: true` on `users/{uid}` creation -> PERMISSION_DENIED.
3. Verified non-admin user updates `verified: true` on own `users/{uid}` -> PERMISSION_DENIED.
4. Spoofed admin email with `email_verified: false` attempts write to `products/p1` -> PERMISSION_DENIED.
5. Authenticated user attempts `get` on another user's `users/{otherUid}` PII (CIN/Passport) -> PERMISSION_DENIED.
6. Authenticated user attempts blanket `list` on `orders` without `userId == request.auth.uid` -> PERMISSION_DENIED.
7. User injects ghost field `extraDiscount: 99` into `orders` create -> PERMISSION_DENIED (`hasOnly` rejection).
8. User creates order with `status: 'delivered'` directly -> PERMISSION_DENIED.
9. User updates `orders/{id}` `totalMad` after creation -> PERMISSION_DENIED.
10. User submits oversized 200-char document ID `orders/aaaa...` -> PERMISSION_DENIED (`isValidId`).
11. User spoofs `createdAt` with past timestamp instead of `request.time` -> PERMISSION_DENIED.
12. Non-owner cancels another user's `meetings/{id}` -> PERMISSION_DENIED.
