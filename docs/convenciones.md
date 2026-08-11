# Convenciones de automatización

## Estructura

```
tests/api/     → HTTP, sin browser
tests/e2e/     → UI con Page Objects
pages/         → una clase por pantalla
test-data/     → factories
mocks/         → OpenAPI + server.js
docs/          → estrategia y diseño de pruebas
```

## Naming de tests

- Archivos: `{feature}.spec.ts`
- Describe: `'Wayni — {área}'`
- Tests en español, comportamiento observable

## Page Objects

- Locators `readonly` en el constructor
- Métodos de negocio: `fillSignupForm()`, `submit()`
- Sin `waitForTimeout()`; usar `expect`, `waitForResponse` o `waitForURL`
- Preferir `data-testid` cuando el front los exponga

## Datos de prueba

- Import desde `test-data/index.ts`
- Emails solo `@test.wayni.local`

## Capas

| Capa | Alcance |
|---|---|
| API (mock) | Reglas deterministas y códigos HTTP |
| E2E | UI del signup paso 1, sin submit en producción |

## CI

- Tests API requieren `npm run mock:start`
- Fallos en API bloquean merge
- E2E se ejecuta localmente o en runner privado; Wayni responde HTTP 403 a runners públicos
