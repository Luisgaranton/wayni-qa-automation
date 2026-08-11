# Wayni — QA Automation (Registro Web)

Solución para un desafío técnico de QA Automation sobre el registro web de [Wayni](https://www.waynimovil.ar/). Prioriza pruebas reproducibles, datos sintéticos y un corte seguro antes de generar altas reales en producción.

## Qué dejé afuera y por qué

| Elemento | Justificación técnica |
|---|---|
| Submit válido y alta real en producción | Evita crear usuarios, disparar comunicaciones o contaminar datos sin ambiente y credenciales de prueba. |
| Backend real y contract testing con Pact | No se dispone de staging ni de un contrato oficial/consumer-provider verificable; probar el mock contra sí mismo no sería contract testing real. |
| OTP/SMS/email reales | Dependen de proveedores, credenciales, costos, tiempos y datos controlados; requieren sandbox o interceptación en staging. |
| Onboarding posterior, KYC, scoring y dinero real | Involucra identidad, terceros, reglas no deterministas y riesgo operativo/compliance; requiere entornos y fixtures especializados. |
| App móvil/Appium y matriz cross-browser | El objetivo implementado es el primer paso del flujo web; ampliar plataformas sin priorización aumentaría costo y mantenimiento. |
| Cucumber/Gherkin | Para este alcance, Playwright Test con nombres descriptivos evita duplicar specs y step definitions; la decisión está en `docs/2d-bdd-decision.md`. |
| Carga/estrés | No debe ejecutarse contra producción ni en cada PR; requiere ambiente aislado, objetivos de performance y una herramienta dedicada como k6. |
| Seguridad ofensiva, fraude y rate limiting | Requieren autorización, especificaciones y un entorno controlado; el mock no representa controles productivos. |
| Validación exhaustiva de copy y visual | Es volátil y de bajo retorno para la regresión diaria; se reserva para revisión manual dirigida. |

## Alcance comprobable

### Implementado y automatizado

| Capa | Cobertura real |
|---|---|
| API sobre mock | 10 pruebas HTTP para registro exitoso, formato inválido, email duplicado, CUIT inválido, mayoría de edad, error 500, JSON malformado, aborto del cliente por timeout, disponibilidad de email y verificación OTP exitosa. |
| UI sobre producción | 4 pruebas en Chromium: presencia de campos obligatorios, carga del formulario, bloqueo al enviar vacío y detección de inputs sin nombre accesible. |
| Datos | Factories TypeScript con Faker para usuarios, email, teléfono y CUIT/CUIL; admiten seed y overrides. |
| Evidencia | Reporte HTML, screenshots; trace y video retenidos ante fallos. Además, se conservan dos screenshots mínimos de ejecuciones CI bloqueadas con HTTP 403. |
| CI | Suite API contra el mock en cada push/PR a `main` o `master`, con reporte conservado 7 días. |

### Parcialmente automatizado

- **Happy path UI:** completa DNI, celular, banco, fecha, email y términos, pero deliberadamente no presiona `Continuar` con datos válidos.
- **OTP:** se prueba únicamente contra el mock local; no valida entrega, expiración, reenvío ni proveedor real.
- **Contrato API:** `mocks/openapi.yaml` documenta el contrato mínimo asumido y `mocks/server.js` permite probar respuestas deterministas. No demuestra paridad con una API real de Wayni.
- **Resiliencia API:** el mock permite forzar un JSON malformado y una respuesta demorada; la suite verifica que el parseo falle y que Playwright aborte la solicitud al vencer un timeout de cliente de 100 ms. Esto no mide la resiliencia del backend real.
- **Accesibilidad:** existe una comprobación acotada de nombres accesibles; no es una auditoría WCAG ni usa un motor como axe.
- **Navegadores/dispositivos:** la suite UI cubre Desktop Chrome; no constituye cobertura cross-browser ni de dispositivos reales.
- **Estabilidad E2E:** no hay esperas fijas y se conservan evidencias ante fallos, pero la configuración actual usa cero reintentos y no demuestra automáticamente dos ejecuciones consecutivas.
- **Formato de casos:** `planilla-casos.xlsx` contiene las columnas y 24 casos.

## Enfoque y tecnologías

- **Playwright Test + TypeScript:** una sola herramienta para UI y HTTP, assertions, paralelismo y evidencias de ejecución.
- **Page Object Model:** `pages/SignupPage.ts` encapsula locators y acciones del formulario. Se usan roles accesibles y posición dentro del `tabpanel` porque el sitio no expone `data-testid`.
- **Factories con Faker:** generan datos sintéticos y variaciones sin mantener fixtures JSON extensos. Los identificadores válidos no se contrastan contra un padrón real, por lo que jamás se envían al backend productivo.
- **Mock Node.js + OpenAPI:** simula reglas y fallos de forma controlada. Es un test double del desafío, no una réplica certificada del backend productivo.
- **GitHub Actions:** automatiza solo la capa estable e independiente de producción: mock + pruebas API.

## Ejecución

Requisitos: Node.js 18+ y npm.

```bash
npm install
npx playwright install chromium
cp .env.example .env
```

En GitHub Actions se usa `npm ci` para realizar una instalación limpia y reproducible desde `package-lock.json`.

API mock (dos terminales):

```bash
npm run mock:start
npm run test:api
```

E2E de producción:

```bash
npm run test:e2e
```

`npm test` ejecuta ambas capas y, por lo tanto, requiere el mock activo y acceso al sitio.

### Cómo leer el reporte

`npm run test:report` abre el último reporte HTML. Cada prueba muestra pasos, duración y errores; los screenshots se adjuntan a los pasos E2E, y ante fallos Playwright retiene trace y video según `playwright.config.ts`. En GitHub Actions, el reporte API se descarga desde el artefacto `playwright-report-api`, disponible durante 7 días.

## Restricción de CI

El E2E de producción se integró inicialmente en GitHub Actions y se intentó ejecutar varias veces, tanto en modo headless como headed con `xvfb`. En las dos ejecuciones cuyos artefactos se conservaron, Wayni respondió **HTTP 403 desde los runners públicos antes de que cargara el formulario**.

Por esta restricción externa, el E2E permanece local o reservado a un runner privado con acceso permitido; no se oculta ni se convierte en falso positivo en el CI público. El workflow actual ejecuta únicamente la suite API contra el mock, y sus fallos sí bloquean el job.

`docs/evidencias-ci/` contiene un screenshot útil de cada uno de esos dos artefactos. Las imágenes muestran únicamente la página `403 Forbidden` recibida por el navegador; su procedencia vincula el resultado con esas ejecuciones de CI, pero no identifica por sí sola la causa del bloqueo ni demuestra el comportamiento de otras ejecuciones.

## Estructura y entregables

```text
docs/                 # estrategia, decisiones y bug hunt
docs/evidencias-ci/   # screenshots mínimos de dos ejecuciones CI con HTTP 403
test-data/            # factories y generadores
tests/api/            # pruebas HTTP contra el mock
tests/e2e/            # registro web, paso 1
mocks/                # contrato mínimo y servidor local
pages/SignupPage.ts   # Page Object
planilla-casos.csv    # diseño y trazabilidad de casos
playwright.config.ts  # proyectos API y Chromium
```

Documentación clave: `docs/1a-mapa-riesgo.md`, `docs/1c-estrategia-datos.md`, `docs/api-mock-limitations.md`, `docs/2d-bdd-decision.md` y `docs/2e-no-automatizaria.md`.

## Con dos semanas más

1. Acordaría un staging con datos sintéticos, OTP interceptable y limpieza por API/TTL.
2. Agregaría contract tests contra el proveedor real del contrato y pruebas de resiliencia sobre un ambiente integrado controlado.
3. Ejecutaría el smoke E2E en un runner privado, dos veces consecutivas, con reintentos controlados y análisis de flakiness.
4. Incorporaría axe como gate de accesibilidad y ampliaría una matriz cross-browser priorizada por uso.

## Autor

Luis Garanton
