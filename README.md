# Villa Cuevita

Web en Next.js 15 (compatible con Node 20.17 del equipo), React 19 y TypeScript. Portada responsive en español e inglés, calendario de tres noches, formulario, Stripe Checkout y panel para la propietaria.

## Arrancar

```sh
npm install
npm run dev
```

Abrir http://localhost:3000. Administración: http://localhost:3000/admin. Inglés: `/en`.

Sin base de datos conectada, las reservas públicas funcionan como una demostración: no cobra, no envía datos personales del formulario y permite probar bloqueos guardados en este navegador. Esos bloqueos se ven también en el calendario público de demostración. El nombre Villa Cuevita, el precio total de 450 €, y la capacidad de 4 personas son provisionales. Las siete fotografías reales están en `public/images/casa/`; `lib/photos.ts` organiza las imágenes y sus textos en español e inglés. La ubicación confirmada es Gáldar, Gran Canaria, y las estancias se han interpretado como tres noches.

El panel `/admin` siempre exige contraseña, también en la demostración. Para probarlo en localhost, definir `ADMIN_PASSWORD` y `SESSION_SECRET` en `.env.local` a partir de `.env.example`. La contraseña no se muestra en la web. El login local sin PostgreSQL limita los intentos en memoria; en un dominio público requiere la base de datos para guardar ese límite. Los bloqueos de demostración siguen siendo datos locales de prueba, no reservas privadas compartidas.

## Activar servicios reales

1. Copiar `.env.example` a `.env.local` y configurar una base PostgreSQL mediante `DATABASE_URL`. Aplicar `database/schema.sql` con la consola de la base de datos.
2. Crear `ADMIN_PASSWORD` (mínimo 16 caracteres) y `SESSION_SECRET` (mínimo 32 caracteres, aleatorio). Usar HTTPS en producción; la cookie de sesión de producción es Secure, HttpOnly y SameSite Strict. El acceso caduca a las ocho horas. Sin credenciales válidas el panel real permanece cerrado.
3. Configurar `NEXT_PUBLIC_SITE_URL` con el origen exacto del despliegue, sin barra final. Se comprueba el origen de las peticiones de escritura.
4. Conectar Stripe inicialmente en modo de prueba: `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET`. Registrar el endpoint `/api/stripe/webhook` para `checkout.session.completed` y `checkout.session.expired`.
5. Confirmar precio TOTAL en céntimos en `STAY_PRICE_CENTS`; confirmar capacidad y ajustar los límites coincidentes del formulario y `app/api/checkout/route.ts`. Revisar el nombre provisional y los textos pendientes; completar titular, contacto, dirección y condiciones de privacidad/cancelación. Solo entonces activar `BOOKING_ENABLED=true`.
6. Probar un pago correcto, un pago rechazado, abandono y expiración, webhook repetido y dos solicitudes simultáneas para las mismas fechas en una base de prueba. El cliente debe aparecer confirmado en `/admin` y sus tres noches ocupadas en la web.
7. Pasar a claves de Stripe de producción y su webhook correspondiente al publicar. Activar los recibos de Stripe si se desea envío automático: esta implementación no incluye servicio de correo transaccional propio.

No hay cuentas externas ni credenciales incluidas. El código de pagos y persistencia necesita pruebas de integración con los servicios reales antes de abrir reservas. Los textos de privacidad y condiciones son borradores explícitos, no textos legales definitivos.

## Reservas y concurrencia

- El servidor calcula tres noches, valida el precio y los datos y comprueba la disponibilidad de nuevo. La noche de salida queda libre.
- PostgreSQL serializa creación de reservas y bloqueos con un bloqueo transaccional compartido; no se confía en la disponibilidad del navegador.
- Stripe cobra en su página alojada. La confirmación utiliza un webhook firmado, importe validado y actualización idempotente. Visitar una URL de éxito nunca confirma por sí solo.
- Una sesión de pago retiene las fechas hasta su confirmación o webhook de expiración (aproximadamente 30 minutos). Volver atrás desde Stripe no las libera inmediatamente.
- Si Stripe falla de forma ambigua durante una petición de red, se mantiene el bloqueo pendiente para evitar dobles reservas. Si no llega ningún webhook, revisar la reserva pendiente en la base de datos y Stripe usando `booking_id` antes de liberar manualmente. Supervisar reintentos del webhook. Las reservas pagadas no se borran desde el botón de liberar bloqueos; cancelaciones y reembolsos requieren un flujo específico aún no incluido.
- Aplicar copias de seguridad y una política de retención a PostgreSQL. La tabla `request_limits` limita intentos de login y checkout; limpiar periódicamente filas caducadas. No se usan cabeceras IP de cliente no verificadas para limitar el acceso.

## SEO y contenido

Español `/`, inglés `/en`, títulos, descripciones, URLs canónicas, alternates de idioma, Open Graph, sitemap y robots. El contenido enlaza la [ruta oficial de Gáldar](https://visitgaldar.es/elcamino), sin inventar distancias desde la casa. Por defecto `SITE_INDEXABLE=false` evita indexar la demostración; activar tras confirmar dominio y contenido. Después enviar el sitemap a Search Console. Falta la dirección exacta para completar datos estructurados fiables de alojamiento. Las fotos reales ya están integradas en la portada, el carrusel de interiores y la galería.

La estrategia editorial está dirigida a viajeros que descubren Gran Canaria desde la Península y otros países, sin restricciones de reserva por procedencia. Para continuar: guía del Camino en Gáldar, cómo llegar desde el aeropuerto, qué hacer en el norte y versión inglesa con información práctica contrastada. La web por sí sola no garantiza posiciones en buscadores.

## Verificación

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Las pruebas de navegador usan Chrome instalado y arrancan el servidor de producción automáticamente en el puerto 3100 después del build. Usan credenciales efímeras de prueba y no conectan la base de datos real. Cubren móvil y escritorio, reserva de demostración, bloqueo/desbloqueo, inglés y rechazo de acceso a APIs privadas. Las pruebas de fechas cubren solapamientos, salida libre, cambios de mes/año, fecha inválida y cambio de horario.

Documentación: [Next.js](https://nextjs.org/docs/app/getting-started/installation), [Stripe Checkout](https://docs.stripe.com/api/checkout/sessions/create), [confirmación por webhook](https://docs.stripe.com/checkout/fulfillment).
