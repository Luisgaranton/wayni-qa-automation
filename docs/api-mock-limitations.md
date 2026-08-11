# Límites de la suite API (mock)

Los tests en `tests/api/` validan el comportamiento HTTP del contrato mínimo implementado por `mocks/server.js`.

La cobertura de resiliencia usa dos disparadores exclusivos del mock:

- `X-Force-Malformed: true` devuelve HTTP 200 con `Content-Type: application/json` y un cuerpo JSON truncado; el test comprueba que el parseo sea rechazado.
- `X-Force-Timeout: true` demora la respuesta 2 segundos; el test configura un timeout de cliente de 100 ms y comprueba que la solicitud sea abortada antes de recibir la respuesta.

Estos casos son determinísticos, pero no prueban el comportamiento del backend productivo ni sustituyen pruebas de contrato contra un proveedor real.

No cubren:

- Paridad con el backend productivo de Wayni
- Envío real de SMS/email ni OTP
- Carga, rate limiting ni vectores de seguridad (CSRF, brute force)
- Persistencia entre entornos

Complemento recomendado en un pipeline productivo: contract testing (Pact) contra staging y smoke E2E acotado.
