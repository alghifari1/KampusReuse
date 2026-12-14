# KampusReuse Security Specification

## 1. Data Invariants
1. **User Profile PII Isolation**: User profiles (`/users/{userId}`) contain PII (`email`, `whatsapp`) and are strictly readable and writable only by the authenticated owner (`request.auth.uid == userId`) with a verified email.
2. **Favorite Ownership**: Favorites (`/users/{userId}/favorites/{listingId}`) are strictly scoped to the owning user (`request.auth.uid == userId`).
3. **Listing Ownership & Terminal Lock**: Marketplace listings (`/listings/{listingId}`) are publicly readable for campus browsing, but creation requires `sellerId == request.auth.uid` and `status == 'available'`. Updates and deletions are restricted to the original `sellerId`. Once `status == 'sold'`, further edits are locked.
4. **Chat Thread Access & Participant Immutability**: Chat threads (`/chats/{chatId}`) are accessible only to `buyerId` or `sellerId`. `buyerId`, `sellerId`, and `listingId` are immutable after creation.
5. **Chat Message Master Gate**: Messages (`/chats/{chatId}/messages/{messageId}`) validate parent chat membership via `get(/databases/$(database)/documents/chats/$(chatId))` and enforce `senderId == request.auth.uid`.
6. **Purchase Order Integrity**: Purchase orders (`/orders/{orderId}`) are accessible only to `buyerId` or `sellerId`, must be created with `status == 'pending'` by `buyerId == request.auth.uid`, and lock once `status` reaches `'completed'` or `'cancelled'`.

## 2. Dirty Dozen Payloads
1. **Ghost Field Injection on Listing Create**: `{ ..., isVerified: true, adminOverride: true }` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Listing Create**: `{ sellerId: "other-user-uid", ... }` -> Rejected by `incoming().sellerId == request.auth.uid`.
3. **Invalid ID Poisoning**: `/listings/../../admin` or 2KB ID -> Rejected by `isValidId(listingId)`.
4. **Timestamp Forgery**: `{ createdAt: "2020-01-01T00:00:00Z" }` -> Rejected by `incoming().createdAt == request.time`.
5. **Unverified Email Write**: Authenticated token with `email_verified: false` -> Rejected by `isVerifiedUser()`.
6. **PII Blanket Scrape**: Non-owner calling `get` or `list` on `/users/{otherUid}` -> Rejected by `isOwner(userId)`.
7. **Terminal State Mutation**: Seller updating a listing whose `status` is already `'sold'` -> Rejected by `existing().status != 'sold'`.
8. **Cross-User Chat Snooping**: Third-party calling `get` on `/chats/{chatId}` -> Rejected by participant check.
9. **Chat Hijacking on Update**: Participant attempting to change `sellerId` or `buyerId` -> Rejected by `affectedKeys().hasOnly(...)` and immutability checks.
10. **Message Sender Spoofing**: Buyer sending a message with `senderId: sellerUid` -> Rejected by `incoming().senderId == request.auth.uid`.
11. **Oversized String DoW**: Listing `description` > 1500 chars or `images` > 5 items -> Rejected by `.size()` checks.
12. **Completed Order Reversal**: Buyer/seller attempting to reopen a `'completed'` order -> Rejected by terminal lock.
