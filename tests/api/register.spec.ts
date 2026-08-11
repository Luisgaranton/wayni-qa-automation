import { test, expect } from '@playwright/test';
import { createSignupUser, createUnderageUser, generateInvalidCuit } from '../../test-data';

const apiBase = process.env.MOCK_API_URL ?? 'http://127.0.0.1:4010';

test.describe('Wayni Registration API (mock)', () => {
  test('POST /register — happy path devuelve pending_otp', async ({ request }) => {
    const user = createSignupUser();
    const response = await request.post(`${apiBase}/register`, { data: user });
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.status).toBe('pending_otp');
    expect(body.registrationId).toMatch(/^reg_/);
  });

  test('POST /register — 400 formato inválido', async ({ request }) => {
    const response = await request.post(`${apiBase}/register`, {
      data: { dni: 'ABC', phone: '1', email: 'bad', birthDate: '99-99-9999', bank: '', acceptTerms: false },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.code).toBeTruthy();
  });

  test('POST /register — 409 email duplicado', async ({ request }) => {
    const user = createSignupUser({ email: 'seed+duplicate@test.wayni.local' });
    const first = await request.post(`${apiBase}/register`, { data: user });
    expect(first.status()).toBe(409);
  });

  test('POST /register — 422 CUIT inválido', async ({ request }) => {
    const user = createSignupUser({ cuit: generateInvalidCuit() });
    const response = await request.post(`${apiBase}/register`, { data: user });
    expect(response.status()).toBe(422);
    expect((await response.json()).code).toBe('INVALID_CUIT');
  });

  test('POST /register — 422 menor de edad', async ({ request }) => {
    const user = createUnderageUser();
    const response = await request.post(`${apiBase}/register`, { data: user });
    expect(response.status()).toBe(422);
    expect((await response.json()).code).toBe('UNDERAGE');
  });

  test('POST /register — 500 error interno simulado', async ({ request }) => {
    const user = createSignupUser();
    const response = await request.post(`${apiBase}/register`, {
      data: user,
      headers: { 'X-Force-500': 'true' },
    });
    expect(response.status()).toBe(500);
  });

  test('POST /register — respuesta JSON malformada', async ({ request }) => {
    const user = createSignupUser();
    const response = await request.post(`${apiBase}/register`, {
      data: user,
      headers: { 'X-Force-Malformed': 'true' },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    await expect(response.json()).rejects.toThrow();
  });

  test('POST /register — el cliente aborta por timeout configurado', async ({ request }) => {
    const user = createSignupUser();
    await expect(
      request.post(`${apiBase}/register`, {
        data: user,
        headers: { 'X-Force-Timeout': 'true' },
        timeout: 100,
      })
    ).rejects.toThrow(/Timeout 100ms exceeded/);
  });

  test('GET /check-email — disponibilidad', async ({ request }) => {
    const available = await request.get(`${apiBase}/check-email`, {
      params: { email: createSignupUser().email },
    });
    expect(available.status()).toBe(200);
    expect((await available.json()).available).toBe(true);

    const taken = await request.get(`${apiBase}/check-email`, {
      params: { email: 'seed+duplicate@test.wayni.local' },
    });
    expect((await taken.json()).available).toBe(false);
  });

  test('POST /verify-otp — happy path', async ({ request }) => {
    const user = createSignupUser();
    const reg = await request.post(`${apiBase}/register`, { data: user });
    const { registrationId } = await reg.json();
    const verify = await request.post(`${apiBase}/verify-otp`, {
      data: { registrationId, code: '123456' },
    });
    expect(verify.status()).toBe(200);
    expect((await verify.json()).status).toBe('verified');
  });
});
