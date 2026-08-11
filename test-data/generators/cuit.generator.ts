import { faker } from '@faker-js/faker/locale/es';

const CUIT_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
const PERSON_PREFIXES = [20, 23, 24, 27] as const;

export type CuitType = (typeof PERSON_PREFIXES)[number];

function computeCheckDigit(prefix: number, dni: string): number {
  const padded = dni.padStart(8, '0');
  const base = `${prefix}${padded}`;
  const sum = base
    .split('')
    .reduce((acc, digit, index) => acc + Number(digit) * CUIT_WEIGHTS[index], 0);
  const remainder = sum % 11;
  if (remainder === 0) return 0;
  if (remainder === 1) return 9;
  return 11 - remainder;
}

export function generateValidCuit(options?: { prefix?: CuitType; dni?: string }): string {
  const prefix = options?.prefix ?? faker.helpers.arrayElement([...PERSON_PREFIXES]);
  const dni = options?.dni ?? faker.string.numeric(8);
  const checkDigit = computeCheckDigit(prefix, dni);
  return `${prefix}${dni.padStart(8, '0')}${checkDigit}`;
}

export function generateInvalidCuit(): string {
  const valid = generateValidCuit();
  const lastDigit = Number(valid.slice(-1));
  const wrongDigit = (lastDigit + 1) % 10;
  return `${valid.slice(0, -1)}${wrongDigit}`;
}

export function isValidCuit(cuit: string): boolean {
  const normalized = cuit.replace(/\D/g, '');
  if (normalized.length !== 11) return false;
  const prefix = Number(normalized.slice(0, 2));
  const dni = normalized.slice(2, 10);
  const checkDigit = Number(normalized.slice(10));
  return computeCheckDigit(prefix, dni) === checkDigit;
}

export function generateDni(): string {
  return faker.string.numeric({ length: { min: 7, max: 8 } });
}
