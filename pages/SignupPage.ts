import { Page, Locator } from '@playwright/test';
import type { SignupUser } from '../test-data';

export class SignupPage {
  readonly page: Page;
  readonly formPanel: Locator;
  readonly heading: Locator;
  readonly dniInput: Locator;
  readonly phoneInput: Locator;
  readonly bankCombobox: Locator;
  readonly birthDateInput: Locator;
  readonly emailInput: Locator;
  readonly termsCheckbox: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.formPanel = page.getByRole('tabpanel', { name: /Primer préstamo/i });
    this.heading = this.formPanel.getByText(/Completá el formulario para saber cuánto podemos prestarte/i);
    const textboxes = this.formPanel.getByRole('textbox');
    this.dniInput = textboxes.nth(0);
    this.phoneInput = textboxes.nth(1);
    this.birthDateInput = textboxes.nth(2);
    this.emailInput = textboxes.nth(3);
    this.bankCombobox = this.formPanel.getByRole('combobox');
    this.termsCheckbox = this.formPanel.getByRole('checkbox', {
      name: /He leído y acepto los términos y condiciones/i,
    });
    this.continueButton = this.formPanel.getByRole('button', { name: 'Continuar' });
  }

  async goto() {
    const url =
      process.env.WAYNI_SIGNUP_URL ?? 'https://app.waynimovil.ar/prestamos#/signup';
    await this.page.setViewportSize({ width: 1280, height: 900 });
    const response = await this.page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 60_000,
    });

    if (response && !response.ok()) {
      throw new Error(`Wayni no está disponible: HTTP ${response.status()} en ${response.url()}`);
    }

    await this.continueButton.waitFor({ state: 'visible', timeout: 30_000 });
    await this.heading.waitFor({ state: 'visible', timeout: 30_000 });
  }

  async fillSignupForm(user: Partial<SignupUser>) {
    if (user.dni) await this.dniInput.fill(user.dni);
    if (user.phone) await this.phoneInput.fill(user.phone);
    if (user.bank) await this.selectBank(user.bank);
    if (user.birthDate) await this.birthDateInput.fill(user.birthDate.replace(/\//g, '-'));
    if (user.email) await this.emailInput.fill(user.email);
    if (user.acceptTerms) await this.checkTerms();
  }

  async selectBank(bank: string) {
    await this.bankCombobox.click();
    await this.bankCombobox.fill(bank);
    const option = this.page.getByRole('option', { name: bank, exact: true });
    await option.waitFor({ state: 'visible', timeout: 10_000 });
    await option.click();
  }

  async checkTerms() {
    if (!(await this.termsCheckbox.isChecked())) {
      await this.termsCheckbox.click({ force: true });
    }
  }

  async submit() {
    await this.continueButton.click();
  }
}
