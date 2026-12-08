# Security Specification — Ruang Belajar Kuliah UMSURA

## 1. Data Invariants
1. Every document under `/users/{userId}`, `/users/{userId}/progress/{progressId}`, and `/users/{userId}/notes/{noteId}` belongs strictly to the authenticated Google user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. Users cannot read, list, create, update, or delete any other user's profile, progress, or notes.
3. No unverified accounts (`email_verified != true`) or unauthenticated requests may read or write any collection.
4. All path IDs (`userId`, `progressId`, `noteId`) must match `^[a-zA-Z0-9_\-]+$` and stay `<= 128` characters.
5. Immutable fields (`uid`, `createdAt`) cannot be changed on update, and timestamps (`createdAt` on create, `updatedAt` on create/update) must equal `request.time`.

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. Unauthenticated read on `/users/u1` -> `PERMISSION_DENIED`
2. Cross-user read on `/users/u2` while signed in as `u1` -> `PERMISSION_DENIED`
3. Unverified email (`email_verified: false`) attempting create on `/users/u1` -> `PERMISSION_DENIED`
4. Identity spoofing: `u1` creating `/users/u1` with `uid: "u2"` -> `PERMISSION_DENIED`
5. Shadow field injection: adding `isAdmin: true` or `role: "admin"` to `/users/u1` -> `PERMISSION_DENIED`
6. Forged `createdAt` timestamp (not `request.time`) on note creation -> `PERMISSION_DENIED`
7. Mutating `createdAt` or `uid` on note update -> `PERMISSION_DENIED`
8. Oversized note content (`> 4000` chars) -> `PERMISSION_DENIED`
9. Oversized ID poisoning (`> 128` chars or special chars in `noteId`) -> `PERMISSION_DENIED`
10. Unbounded array injection (`masteredCardIds.size() > 200`) -> `PERMISSION_DENIED`
11. Out-of-bounds `progressPercent` (`< 0` or `> 100`) -> `PERMISSION_DENIED`
12. Blanket `list` query on `/users` -> `PERMISSION_DENIED`
