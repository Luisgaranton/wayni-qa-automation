import { Page, TestInfo } from '@playwright/test';

export async function stepWithScreenshot(
  testInfo: TestInfo,
  page: Page,
  name: string,
  action: () => Promise<void>
) {
  await testInfo.attach(`${name} — antes`, {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });

  await action();

  await testInfo.attach(`${name} — después`, {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
}
