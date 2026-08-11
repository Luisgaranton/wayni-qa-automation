# Decisión BDD

## Decisión: no usar Cucumber/Gherkin

### Motivos

| Factor | Análisis |
|---|---|
| Alcance | Registro paso 1 + suite API |
| Overhead | Cucumber duplica lo que Playwright Test expresa en TypeScript |
| Mantenimiento | Un solo lenguaje (TS) para specs, PO y factories |

### Cuándo sí aplicarlo

- Producto valida reglas leyendo `.feature` antes del desarrollo
- Regresión amplia con stakeholders no técnicos

### Alternativa

- Specs Playwright con nombres descriptivos
- Page Object Model en `pages/`
- Casos de negocio en `planilla-casos.csv`

### Escenario de referencia

```gherkin
Feature: Registro de nuevo cliente para primer préstamo

  Scenario: Registro exitoso del primer paso
    Dado que estoy en el formulario de registro web
    Cuando completo DNI, celular, banco, fecha de nacimiento y email válidos
    Y acepto términos y condiciones
    Entonces puedo continuar al paso de verificación
```
