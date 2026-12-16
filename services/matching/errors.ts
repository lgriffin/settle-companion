// services/matching/errors.ts

// The cents do not add up. The caller marks the payout needs_review.
export class UnbalancedError extends Error {}

// A payout and its invoices must share one currency. Settle does not convert.
export class CurrencyMismatchError extends Error {}
