import { faker } from '@faker-js/faker/locale/es';

const MOBILE_AREA_CODES = ['11', '221', '351', '341', '261', '381', '299', '342'];

export function generatePhoneAR(): string {
  const area = faker.helpers.arrayElement(MOBILE_AREA_CODES);
  const localLength = Math.max(10 - area.length, 6);
  return `${area}${faker.string.numeric(localLength)}`;
}

export function generateInvalidPhoneAR(): string {
  return faker.helpers.arrayElement(['123', '0011123456789', 'abc1234567', '']);
}
