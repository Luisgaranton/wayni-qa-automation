import { faker } from '@faker-js/faker/locale/es';
import { generateDni, generateValidCuit } from './cuit.generator';
import { generateTestEmail } from './email.generator';
import { generatePhoneAR } from './phone.generator';

export const BANKS = [
  'BBVA',
  'Galicia',
  'Santander',
  'Credicoop',
  'Ciudad',
  'BNA',
  'Macro',
  'Patagonia',
] as const;

export type BankName = (typeof BANKS)[number];

export interface SignupUser {
  dni: string;
  cuit: string;
  phone: string;
  email: string;
  birthDate: string;
  bank: BankName;
  acceptTerms: boolean;
}

function formatBirthDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function createSignupUser(overrides: Partial<SignupUser> = {}): SignupUser {
  const birthDate =
    overrides.birthDate ??
    formatBirthDate(faker.date.birthdate({ min: 18, max: 65, mode: 'age' }));

  const dni = overrides.dni ?? generateDni();

  return {
    dni,
    cuit: overrides.cuit ?? generateValidCuit({ dni }),
    phone: overrides.phone ?? generatePhoneAR(),
    email: overrides.email ?? generateTestEmail('signup'),
    birthDate,
    bank: overrides.bank ?? faker.helpers.arrayElement([...BANKS]),
    acceptTerms: overrides.acceptTerms ?? true,
  };
}

export function createUnderageUser(): SignupUser {
  const birthDate = formatBirthDate(faker.date.birthdate({ min: 14, max: 17, mode: 'age' }));
  return createSignupUser({ birthDate });
}

export function createInvalidFormatUser(): SignupUser {
  return createSignupUser({
    email: 'invalid-email',
    phone: '123',
    dni: 'ABC',
  });
}
