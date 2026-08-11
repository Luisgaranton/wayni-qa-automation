# Qué no automatizar

Lista acotada con criterio de ROI y riesgo para el flujo de registro Wayni.

---

## 1. Verificación visual de emails/SMS transaccionales

**Por qué:** depende de proveedores externos (Twilio, SendGrid, etc.), inbox real o sandbox con costo/latencia.  
**Alternativa:** revisión manual periódica + contrato de plantilla; en staging, interceptar webhook o usar Mailosaur solo para smoke pre-release.  
**ROI:** bajo para CI diario; alto esfuerzo de mantenimiento.

---

## 2. Validación exhaustiva de copy, i18n y typos legales

**Por qué:** cambia seguido (marketing, legal); tests E2E frágiles (`getByText('Tu datos')`).  
**Alternativa:** checklist de QA manual en release + lint de copy en CMS si existe.  
**Excepción:** sí automatizaría **regresión de montos legales críticos** si fueran data-driven desde backend.

---

## 3. Flujo completo de onboarding con KYC biométrico y dinero real

**Por qué:** no ejecutable en producción; requiere staging dedicado, DNI de prueba del proveedor KYC, CBU de sandbox bancario.  
**Alternativa:** smoke manual en staging + contratos API; E2E solo hasta paso previo a OTP en prod.

---

## 4. Pruebas de carga / estrés del registro

**Por qué:** riesgo de impactar prod; requiere herramienta aparte (k6, Gatling) y acuerdo de ventana.  
**Alternativa:** performance testing en ambiente aislado, fuera del pipeline de PR.

---

## 5. Compatibilidad en todos los dispositivos móviles reales

**Por qué:** matriz infinita; Wayni empuja fuertemente app nativa.  
**Alternativa:** smoke responsive en 2 viewports (mobile/desktop) + suite Appium separada si hay presupuesto.

---

## 6. Detección de fraude / scoring crediticio

**Por qué:** caja negra con ML; resultados no deterministas.  
**Alternativa:** tests de contrato en inputs/outputs del servicio de scoring en staging con fixtures controlados.

---

## Resumen

Automatizo **reglas deterministas** (formato, duplicados, edad, OTP format) en API mock + **happy path parcial UI**. Delego a manual/staging especializado lo que depende de terceros, no determinismo o compliance visual fino.
