const TEST_DOMAIN = 'test.wayni.local';

function uniqueSuffix(): string {
  const ci = process.env.CI_JOB_ID ?? process.env.GITHUB_RUN_ID;
  if (ci) return `ci-${ci}-${Date.now()}`;
  return `${Date.now()}`;
}

export function generateTestEmail(tag = 'qa'): string {
  return `${tag}+${uniqueSuffix()}@${TEST_DOMAIN}`;
}

export function generateDuplicateEmailSeed(): string {
  return `seed+duplicate@${TEST_DOMAIN}`;
}

export function isTestDomainEmail(email: string): boolean {
  return email.endsWith(`@${TEST_DOMAIN}`);
}

export function generateInvalidEmail(): string {
  return 'not-an-email';
}
