export const DEMO_CODE = "123456";

export function normalizeDigits(input: string) {
  return input
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

export function normalizeMobile(input: string) {
  const number = normalizeDigits(input).replace(/[\s()-]/g, "");
  const national = number.replace(/^(?:\+98|0098)/, "0");
  return /^09[0-9]{9}$/.test(national) ? national : null;
}
