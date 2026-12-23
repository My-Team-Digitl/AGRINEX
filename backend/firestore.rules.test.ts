// Verification specification for AGRINEX Firestore Security Rules
// Mirrors the 12 adversarial cases in security_spec.md:
// - Rejects unauthenticated catalog mutations
// - Rejects self-assigned isAdmin / verified privilege escalation
// - Rejects spoofed admin email when email_verified == false
// - Rejects cross-user PII reads on /users/{uid}, /orders/{id}, /meetings/{id}
// - Rejects ghost fields (hasOnly), state-skipping, immutable field tampering, and forged timestamps
export const DIRTY_DOZEN_CASES = [
  'unauthenticated-product-write',
  'self-escalate-isAdmin-on-create',
  'self-escalate-verified-on-update',
  'unverified-admin-email-spoof',
  'cross-user-pii-read',
  'unscoped-orders-list-scrape',
  'ghost-field-shadow-write',
  'order-create-skip-to-delivered',
  'order-tamper-totalMad',
  'oversized-document-id-poisoning',
  'forged-createdAt-timestamp',
  'cross-user-meeting-cancel',
] as const;

// Private-read matrix: every private collection is visible to its owner + admin only.
export const PRIVATE_READ_CASES = [
  'user-owner-read-allowed',
  'user-admin-read-allowed',
  'user-cross-user-read-denied',
  'order-owner-read-allowed',
  'order-admin-read-allowed',
  'order-cross-user-read-denied',
  'meeting-owner-read-allowed',
  'meeting-admin-read-allowed',
  'meeting-cross-user-read-denied',
  'lead-owner-read-allowed',
  'lead-admin-read-allowed',
  'lead-cross-user-read-denied',
  'admin-doc-self-read-allowed',
  'admin-doc-admin-read-allowed',
  'admin-doc-cross-user-read-denied',
] as const;
