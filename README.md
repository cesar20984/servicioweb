# Directorio Sitiova

La lista oficial de proyectos públicos está en `projects.json`. Para agregar un sitio nuevo:

1. Verificar que su subdominio HTTPS público de `sitiova.cl` funciona y que no es un panel privado, servicio de infraestructura ni sitio de pruebas.
2. Guardar su icono oficial en `assets/project-icons/`.
3. Añadir su nombre, URL, descripción breve e icono en `projects.json`.
4. Ejecutar `node scripts/build-directory.mjs` para regenerar la portada HTML y sus datos estructurados. Comprobar enlaces y móvil.
5. Confirmar los cambios en GitHub; Vercel despliega la portada existente.

No agrega automáticamente todos los DNS: los registros técnicos o privados no deben publicarse. No requiere base de datos ni APIs de terceros. La lista es HTML estático accesible incluso sin JavaScript.
