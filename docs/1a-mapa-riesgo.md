# Mapa de flujo y matriz de riesgo — Registro Wayni

## Flujo observado (web)

```mermaid
flowchart TD
    A[Landing waynimovil.ar] --> B[CTA Préstamo / Signup]
    B --> C[Formulario paso 1<br/>DNI, celular, banco, fecha nac., email, T&C]
    C -->|Validación cliente OK| D[Submit → Backend registro]
    C -->|Campo vacío / formato| C1[Error inline / HTML5]
    C -->|Sin aceptar T&C| C2[Bloqueo submit]
    D -->|201| E[OTP SMS o email]
    D -->|409| D1[Email/tel duplicado]
    D -->|422| D2[Regla negocio: edad, CUIT, fraude]
    D -->|5xx / timeout| D3[Error genérico / reintento]
    E -->|OTP válido| F[Onboarding: CBU, KYC, oferta préstamo]
    E -->|OTP inválido/vencido| E1[Reenvío / bloqueo temporal]
    E -->|Abandono| E2[Estado pendiente — email liberado?]
    F --> G[Cuenta activa / primera operación]

    style C1 fill:#fee
    style D1 fill:#fee
    style D2 fill:#fee
    style D3 fill:#fee
    style E1 fill:#fee
```

> **Corte E2E:** tests llegan hasta completar el formulario; no hacen submit en producción.

---

## Matriz de riesgo (impacto de negocio)

| Paso / regla | Probabilidad de falla | Impacto de negocio | Prioridad | Justificación |
|---|---|---|---|---|
| Doble submit en alta | Media | Alto — cuentas duplicadas, fraude, carga soporte | **P0** | Dos requests concurrentes pueden generar registros paralelos si no hay idempotency key |
| Email/teléfono duplicado no detectado | Media | Alto — suplantación, inconsistencia CRM | **P0** | Riesgo operativo y reputacional en servicio financiero |
| Alta con DNI/CUIT inválido o menor de edad | Media | Alto — riesgo regulatorio BCRA / compliance | **P0** | Habilita operaciones con identidad inválida |
| OTP no entregado / SLA > 2 min | Media | Alto — caída de conversión medible | **P1** | Abandono directo del funnel; costo de adquisición perdido |
| OTP brute-force sin rate limit | Baja | Alto — bypass de verificación | **P0** | Vector de fraude si no hay throttling |
| Abandono post-OTP — email bloqueado | Media | Medio — usuario legítimo no puede reintentar | **P1** | Impacto en conversión y tickets a soporte |
| Validación solo HTML5 (email/tel) | Alta | Medio — UX pobre, datos basura en analytics | **P2** | No es fraude directo pero degrada calidad del funnel |
| Inputs sin label accesible | Alta | Medio — exclusión usuarios con lector de pantalla + riesgo legal | **P1** | WCAG; sector financiero auditado |
| Error 5xx sin mensaje claro | Media | Medio — abandono y reintentos duplicados | **P2** | Impacto en conversión, no en integridad |
| Copy legal incorrecto ($500.0000) | Alta | Bajo-Medio — confianza / cumplimiento informativo | **P3** | Daño reputacional, no bloquea operación |

---

## Preguntas al PM / negocio

Estas respuestas **cambiarían la estrategia de prueba** si fueran distintas a lo asumido:

1. **¿Qué pasa si el usuario abandona después de solicitar OTP?** ¿El email queda reservado 24h, indefinidamente, o se libera de inmediato? → Define casos de reintento y cleanup de datos.
2. **¿Hay rate limiting en reenvío de OTP y en intentos de verificación?** ¿Cuántos intentos y ventana temporal? → Define pruebas de seguridad P0 vs. solo happy path.
3. **¿Email y teléfono son únicos a nivel negocio independientemente del DNI?** ¿Se permite mismo teléfono con otro DNI? → Cambia matriz 409 y casos de fraude.
4. **¿Cuál es el SLA aceptable de envío SMS/email de confirmación?** ¿Hay fallback de canal? → Define pruebas de performance percibida y alertas.
5. **¿Qué evento cuenta como “alta exitosa” en métricas de conversión?** ¿Submit del form, OTP verificado, o cuenta con CBU cargado? → Alinea criterios de aceptación E2E vs. API.
6. **¿El flujo web y app móvil comparten el mismo backend de registro?** → Decide si duplicar suite o priorizar una plataforma.
7. **¿Hay entorno de staging con SMS/email mockeado para QA?** → Habilita o no automatizar paso OTP.
8. **¿Se valida edad mínima (18) y mayoría (70) en backend además del front?** → Prioridad de pruebas API 422.

---

## Supuestos documentados

- Registro web comparte reglas con app móvil (no verificado con equipo).
- OTP se envía por SMS prioritariamente (inferido de copy del sitio).
- No se dispone de ambiente de pruebas; API tests usan mock propio alineado a contrato inferido.
