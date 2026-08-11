const http = require('http');
const { URL } = require('url');

const PORT = Number(process.env.MOCK_PORT || 4010);
const registrations = new Map();
const usedEmails = new Set(['seed+duplicate@test.wayni.local']);
const usedPhones = new Set();

function json(res, status, body, delayMs = 0) {
  const send = () => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  delayMs > 0 ? setTimeout(send, delayMs) : send();
}

function malformedJson(res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end('{"status":"pending_otp"');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error('invalid_json'));
      }
    });
  });
}

function isValidCuit(cuit) {
  const n = String(cuit || '').replace(/\D/g, '');
  if (n.length !== 11) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = n
    .slice(0, 10)
    .split('')
    .reduce((acc, d, i) => acc + Number(d) * weights[i], 0);
  const mod = sum % 11;
  const expected = mod === 0 ? 0 : mod === 1 ? 9 : 11 - mod;
  return expected === Number(n[10]);
}

function parseBirthDate(value) {
  const [dd, mm, yyyy] = String(value || '').split('-').map(Number);
  if (!dd || !mm || !yyyy) return null;
  return new Date(yyyy, mm - 1, dd);
}

function isAdult(birthDate) {
  const dob = parseBirthDate(birthDate);
  if (!dob) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 18;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const delayMs = Number(req.headers['x-mock-delay-ms'] || 0);

  if (req.method === 'GET' && url.pathname === '/health') {
    return json(res, 200, { ok: true }, delayMs);
  }

  if (req.method === 'GET' && url.pathname === '/check-email') {
    const email = url.searchParams.get('email');
    if (!email || !email.includes('@')) {
      return json(res, 400, { code: 'INVALID_EMAIL', message: 'Email inválido' }, delayMs);
    }
    return json(res, 200, { email, available: !usedEmails.has(email.toLowerCase()) }, delayMs);
  }

  if (req.method === 'POST' && url.pathname === '/register') {
    if (req.headers['x-force-500'] === 'true') {
      return json(res, 500, { code: 'INTERNAL_ERROR', message: 'Error interno simulado' }, delayMs);
    }
    if (req.headers['x-force-malformed'] === 'true') {
      return malformedJson(res);
    }
    if (req.headers['x-force-timeout'] === 'true') {
      return json(res, 504, { code: 'GATEWAY_TIMEOUT', message: 'Timeout simulado' }, delayMs + 2000);
    }

    let body;
    try {
      body = await readBody(req);
    } catch {
      return json(res, 400, { code: 'INVALID_JSON', message: 'JSON inválido' }, delayMs);
    }

    const { dni, cuit, phone, email, birthDate, bank, acceptTerms } = body;

    if (!/^[0-9]{7,8}$/.test(String(dni || ''))) {
      return json(res, 400, { code: 'INVALID_DNI', message: 'DNI con formato inválido' }, delayMs);
    }

    if (!phone || !/^[0-9]{10,11}$/.test(String(phone))) {
      return json(res, 400, { code: 'INVALID_PHONE', message: 'Teléfono con formato inválido' }, delayMs);
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return json(res, 400, { code: 'INVALID_EMAIL', message: 'Email con formato inválido' }, delayMs);
    }

    if (!birthDate || !/^\d{2}-\d{2}-\d{4}$/.test(String(birthDate))) {
      return json(res, 400, { code: 'INVALID_BIRTHDATE', message: 'Fecha de nacimiento inválida' }, delayMs);
    }

    if (!bank) {
      return json(res, 400, { code: 'INVALID_BANK', message: 'Banco requerido' }, delayMs);
    }

    if (!acceptTerms) {
      return json(res, 400, { code: 'TERMS_REQUIRED', message: 'Debe aceptar términos' }, delayMs);
    }

    const emailKey = String(email).toLowerCase();
    if (usedEmails.has(emailKey)) {
      return json(res, 409, { code: 'EMAIL_EXISTS', message: 'El email ya está registrado' }, delayMs);
    }
    if (usedPhones.has(String(phone))) {
      return json(res, 409, { code: 'PHONE_EXISTS', message: 'El teléfono ya está registrado' }, delayMs);
    }

    if (cuit && !isValidCuit(cuit)) {
      return json(res, 422, { code: 'INVALID_CUIT', message: 'CUIT/CUIL con dígito verificador inválido' }, delayMs);
    }

    if (!isAdult(birthDate)) {
      return json(res, 422, { code: 'UNDERAGE', message: 'El usuario debe ser mayor de 18 años' }, delayMs);
    }

    const registrationId = `reg_${Date.now()}`;
    usedEmails.add(emailKey);
    usedPhones.add(String(phone));
    registrations.set(registrationId, { ...body, status: 'pending_otp' });

    return json(
      res,
      201,
      { registrationId, status: 'pending_otp', otpChannel: 'sms' },
      delayMs
    );
  }

  if (req.method === 'POST' && url.pathname === '/verify-otp') {
    let body;
    try {
      body = await readBody(req);
    } catch {
      return json(res, 400, { code: 'INVALID_JSON', message: 'JSON inválido' }, delayMs);
    }

    const { registrationId, code } = body;
    if (!registrationId || !registrations.has(registrationId)) {
      return json(res, 400, { code: 'UNKNOWN_REGISTRATION', message: 'Registro no encontrado' }, delayMs);
    }
    if (!/^[0-9]{6}$/.test(String(code || ''))) {
      return json(res, 400, { code: 'INVALID_OTP', message: 'Código OTP inválido' }, delayMs);
    }
    if (code === '000000') {
      return json(res, 400, { code: 'OTP_EXPIRED', message: 'Código OTP expirado' }, delayMs);
    }

    registrations.get(registrationId).status = 'verified';
    return json(res, 200, { status: 'verified' }, delayMs);
  }

  json(res, 404, { code: 'NOT_FOUND', message: 'Ruta no encontrada' }, delayMs);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Wayni mock API listening on http://127.0.0.1:${PORT}`);
});
