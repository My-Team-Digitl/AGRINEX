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
