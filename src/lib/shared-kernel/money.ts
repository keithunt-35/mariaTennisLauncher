import type { Brand } from "./brand";

export type CurrencyCode = Brand<string, "CurrencyCode">;

export type Money = Readonly<{
  amountMinor: bigint;
  currency: CurrencyCode;
}>;

const currencyPattern = /^[A-Z]{3}$/;

export function currencyCode(value: string): CurrencyCode {
  const normalized = value.trim().toUpperCase();

  if (!currencyPattern.test(normalized)) {
    throw new TypeError("Currency codes must contain exactly three letters.");
  }

  return normalized as CurrencyCode;
}

export function money(amountMinor: bigint, currency: string): Money {
  return Object.freeze({
    amountMinor,
    currency: currencyCode(currency),
  });
}

export function addMoney(left: Money, right: Money): Money {
  assertSameCurrency(left, right);
  return money(left.amountMinor + right.amountMinor, left.currency);
}

export function subtractMoney(left: Money, right: Money): Money {
  assertSameCurrency(left, right);
  return money(left.amountMinor - right.amountMinor, left.currency);
}

function assertSameCurrency(left: Money, right: Money): void {
  if (left.currency !== right.currency) {
    throw new RangeError(
      `Cannot combine ${left.currency} and ${right.currency} amounts.`,
    );
  }
}
