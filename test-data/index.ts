import { faker } from '@faker-js/faker/locale/es';

const seed = process.env.FAKER_SEED ? Number(process.env.FAKER_SEED) : undefined;
if (seed !== undefined && !Number.isNaN(seed)) {
  faker.seed(seed);
}

export * from './generators/cuit.generator';
export * from './generators/email.generator';
export * from './generators/phone.generator';
export * from './generators/user.factory';

export { faker };
