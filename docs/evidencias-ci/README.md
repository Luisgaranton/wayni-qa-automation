# Evidencias CI de Wayni

Este directorio conserva únicamente un screenshot relevante de cada uno de dos artefactos de GitHub Actions:

- `wayni-ci-ejecucion-a-http-403.png`
- `wayni-ci-ejecucion-b-http-403.png`

Ambas imágenes muestran que el navegador recibió una página `403 Forbidden` durante esas ejecuciones en runners públicos, antes de cargar el formulario. Los screenshots son idénticos byte a byte porque las dos ejecuciones produjeron la misma vista.

Esta evidencia no determina por sí sola la causa del HTTP 403, no prueba el estado del formulario y no permite generalizar el resultado a otras redes o ejecuciones. Se descartaron los PNG en blanco y no se copiaron HTML, video, trace, logs ni metadatos generados.
