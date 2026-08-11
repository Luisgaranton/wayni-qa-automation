import { test, expect } from '@playwright/test';
import { SignupPage } from '../../pages/SignupPage';
import { createSignupUser } from '../../test-data';
import { stepWithScreenshot } from './helpers/step-screenshot';

test.describe('Wayni — Registro web (paso 1)', () => {
  test('muestra formulario de registro con campos obligatorios', async ({ page }, testInfo) => {
    const signup = new SignupPage(page);
    await stepWithScreenshot(testInfo, page, '01 — abrir signup', () => signup.goto());

    await expect(signup.heading).toBeVisible();
    await expect(signup.dniInput).toBeVisible();
    await expect(signup.phoneInput).toBeVisible();
    await expect(signup.bankCombobox).toBeVisible();
    await expect(signup.birthDateInput).toBeVisible();
    await expect(signup.emailInput).toBeVisible();
    await expect(signup.continueButton).toBeVisible();
    await expect(signup.termsCheckbox).toBeVisible();

    await testInfo.attach('02 — formulario visible', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  test('completa formulario paso 1', async ({ page }, testInfo) => {
    const user = createSignupUser({ bank: 'BBVA' });
    const signup = new SignupPage(page);

    await stepWithScreenshot(testInfo, page, '01 — abrir signup', () => signup.goto());
    await stepWithScreenshot(testInfo, page, '02 — completar DNI', () => signup.dniInput.fill(user.dni));
    await stepWithScreenshot(testInfo, page, '03 — completar celular', () =>
      signup.phoneInput.fill(user.phone)
    );
    await stepWithScreenshot(testInfo, page, '04 — seleccionar banco', () =>
      signup.selectBank(user.bank!)
    );
    await stepWithScreenshot(testInfo, page, '05 — completar fecha nacimiento', () =>
      signup.birthDateInput.fill(user.birthDate.replace(/\//g, '-'))
    );
    await stepWithScreenshot(testInfo, page, '06 — completar email', () =>
      signup.emailInput.fill(user.email)
    );
    await stepWithScreenshot(testInfo, page, '07 — aceptar términos', () => signup.checkTerms());

    await expect(signup.dniInput).toHaveValue(user.dni);
    await expect(signup.phoneInput).toHaveValue(user.phone);
    await expect(signup.bankCombobox).toHaveValue('BBVA');
    await expect(signup.emailInput).toHaveValue(user.email);
    await expect(signup.termsCheckbox).toBeChecked();

    await testInfo.attach('08 — formulario completo', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  test('submit incompleto — no avanza de pantalla', async ({ page }, testInfo) => {
    const signup = new SignupPage(page);
    await stepWithScreenshot(testInfo, page, '01 — abrir signup', () => signup.goto());
    await stepWithScreenshot(testInfo, page, '02 — click continuar vacío', () => signup.submit());

    await expect(page).toHaveURL(/signup/);
    await expect(signup.continueButton).toBeVisible();
  });

  test('inputs del formulario tienen nombre accesible', async ({ page }, testInfo) => {
    const signup = new SignupPage(page);
    await stepWithScreenshot(testInfo, page, '01 — abrir signup', () => signup.goto());

    await expect(signup.termsCheckbox).toHaveAccessibleName(/términos y condiciones/i);

    const unlabeledInputs = await signup.formPanel.getByRole('textbox').evaluateAll((inputs) =>
      inputs.filter((input) => {
        const el = input as HTMLInputElement;
        const hasLabel = el.labels && el.labels.length > 0;
        const hasAria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
        return !hasLabel && !hasAria;
      }).length
    );

    expect(unlabeledInputs).toBeGreaterThan(0);

    await testInfo.attach('02 — resultado accesibilidad', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
