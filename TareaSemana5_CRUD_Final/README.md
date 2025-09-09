# Tarea Semana 5 - Entrega Final (CRUD Producto) - Nivel Excelente

Este proyecto implementa un CRUD completo para la entidad **Producto**, más **autenticación basada en cookies**, protección XSRF, validaciones y mejores prácticas solicitadas en los criterios de evaluación.

## Resumen (cómo cumple criterios)
1. **Funcionalidad de autenticación (30%)**: Login completo `/api/login` que genera cookie de autenticación HttpOnly (`auth_cookie`), protección de rutas para operaciones POST/PUT/DELETE en productos. Logout limpia cookies. Manejo de credenciales inválidas (401). Sesión con expiración y sliding expiration.
2. **Cookies y sesión segura (25%)**: `auth_cookie` es HttpOnly, Secure y SameSite=None. Se emite cookie `XSRF-TOKEN` legible por JS y backend valida header `X-XSRF-TOKEN` en solicitudes que mutan estado. Angular envía XSRF header automáticamente. `withCredentials: true` en clientes.
3. **Arquitectura & calidad de código (15%)**: Backend con EF Core, DbContext, modelos, DI; Password hashing con PBKDF2; Frontend con servicios, guard y separacion de responsabilidades.
4. **UX y validación de formulario (10%)**: Formularios reactivos, mensajes de validación, submit deshabilitado si inválido, navegación post-login.
5. **Errores, pruebas y respuestas HTTP (10%)**: Códigos 200/201/400/401/404 apropiados; manejo de errores en frontend; incluimos colección Postman y archivo .http para pruebas.
6. **Entregables y documentación (10%)**: README con pasos, variables, endpoints; Postman collection incluida; estructura clara.

## Requisitos
- .NET 8 SDK, Visual Studio 2022 o VS Code
- Node.js 18+, Angular CLI

## Backend
Ruta: `Backend`
- Ejecutar solución `TareaSemana5_Final.sln` en Visual Studio.
- La DB SQLite `productos_auth.db` se crea automáticamente en la carpeta del backend.
- Usuarios por defecto: `admin` / `Admin123!`, `user` / `User123!`
- Endpoints principales:
  - POST /api/login  { username, password }  -> establece cookie de sesión y XSRF-TOKEN
  - POST /api/logout
  - GET  /api/me
  - GET  /api/productos
  - GET  /api/productos/{id}
  - POST /api/productos  (requiere sesión + XSRF header)
  - PUT  /api/productos/{id}  (requiere sesión + XSRF header)
  - DELETE /api/productos/{id}  (requiere sesión + XSRF header)

## Frontend
Ruta: `Frontend`
- `npm install`
- `npm start` (sirve en http://localhost:4200)
- Asegúrate de que la URL del backend (`https://localhost:7248`) esté correcta en `src/app/product.service.ts` y `src/app/auth.service.ts`.

## Pruebas y colección
- Incluimos `postman_collection.json` y `requests.http` para validar endpoints.
- Use Postman con opción "Send cookies" y CORS si prueba desde browser.

## Notas finales
- En producción considere usar migraciones EF Core (`dotnet ef migrations add Initial` / `dotnet ef database update`), HTTPS válido, y políticas de CORS más estrictas.
- Para cualquier ajuste (nombres de entidad, campos, o añadir pruebas unitarias) comuníquese y lo dejo listo.

