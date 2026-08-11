# Estrategia de datos de prueba

## Ubicación

Factories en código TypeScript bajo `test-data/`:

```
test-data/
├── generators/
│   ├── user.factory.ts
│   ├── cuit.generator.ts
│   ├── phone.generator.ts
│   └── email.generator.ts
└── index.ts
```

Import único desde tests:

```typescript
import { createSignupUser, generateValidCuit } from '../test-data';
```

---

## Determinismo vs. paralelismo

| Enfoque | Implementación | Cuándo |
|---|---|---|
| **Seed fijo** | `FAKER_SEED=20260811` → `faker.seed()` en `test-data/index.ts` | Runs locales reproducibles al depurar |
| **Sufijo único** | `email`: `qa+{timestamp}@test.wayni.local`; en CI también `CI_JOB_ID` / `GITHUB_RUN_ID` | Evita colisiones en paralelo y en pipelines |

**Trade-off elegido:** híbrido. Seed fija nombres/datos secundarios para reproducibilidad; campos únicos (email, teléfono en API mock) llevan sufijo temporal. Priorizo **paralelismo en CI** sobre determinismo total, porque el mock no persiste entre jobs aislados.

---

## Colisiones en CI

- Emails usan dominio reservado `@test.wayni.local` (nunca dominios reales).
- Sufijo `ci-{GITHUB_RUN_ID}-{timestamp}` en generador de email.
- Mock API mantiene `usedEmails` / `usedPhones` en memoria por proceso — cada job de CI levanta mock limpio.

---

## Limpieza post-ejecución

| Capa | Cleanup |
|---|---|
| **Mock API** | No persiste — reinicio del proceso = estado limpio |
| **E2E producción** | **No se ejecuta submit real** — no hay cuentas que borrar |
| **Staging (futuro)** | Job teardown con API admin o TTL de datos de prueba |

---

## Por qué factories y no fixtures JSON

- Variaciones infinitas (DNI, CUIT con DV válido, fechas límite) sin mantener decenas de archivos estáticos.
- Overrides puntuales: `createSignupUser({ email: 'seed+duplicate@test.wayni.local' })`.
- Validadores de reglas argentinas (CUIT/CUIL) viven junto al generador — una sola fuente de verdad.

---

## Secretos

- `.env.example` versionado; `.env` ignorado en git.
- Mock no requiere credenciales reales.
- **Prohibido** commitear API keys, tokens SMS o credenciales de prod.

---

## Datos sensibles / compliance

- DNI/CUIT son sintéticos y, en el caso del CUIT/CUIL, respetan el algoritmo de dígito verificador. No se contrastan contra un padrón para demostrar que no estén asignados, por lo que no se envían a producción.
- Dominio de email claramente de prueba.
- No se incorporan datos conocidos de personas reales ni se completa onboarding con dinero/KYC real.
