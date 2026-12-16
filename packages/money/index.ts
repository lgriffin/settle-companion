// packages/money/index.ts, imported as "@settle/money"
//
// Every amount in Settle is a Money: a whole number of minor units (cents,
// for dollars) plus an ISO 4217 currency code. There is no floating point
// amount anywhere, so there is no fraction of a cent to lose.

export interface Money {
  amountMinor: number;
  currency: string;
}

export class InvalidMoneyError extends Error {}

// Three capital letters, such as "USD" or "EUR".
const CURRENCY_CODE = /^[A-Z]{3}$/;

// Builds a Money and refuses anything that is not whole minor units plus a code.
export function money(amountMinor: number, currency: string): Money {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new InvalidMoneyError(`amount must be a whole number of minor units, got ${amountMinor}`);
  }
  if (!CURRENCY_CODE.test(currency)) {
    throw new InvalidMoneyError(`currency must be a three-letter code, got "${currency}"`);
  }
  return { amountMinor, currency };
}

// Adds two amounts. Adding across currencies is refused, never converted.
export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new InvalidMoneyError(`cannot add ${a.currency} to ${b.currency}`);
  }
  return money(a.amountMinor + b.amountMinor, a.currency);
}

// Text for a person to read, such as "3,915.52 USD".
// A simplification: it assumes two decimal places, which is true of the
// currencies this repository uses and not of every currency.
export function formatMoney(value: Money): string {
  const sign = value.amountMinor < 0 ? "-" : "";
  const absolute = Math.abs(value.amountMinor);
  const major = Math.floor(absolute / 100).toLocaleString("en-US");
  const minor = String(absolute % 100).padStart(2, "0");
  return `${sign}${major}.${minor} ${value.currency}`;
}
