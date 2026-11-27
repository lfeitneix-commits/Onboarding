# Onboarding Neix

Guía de bienvenida para el equipo de Neix (`public/index.html`), publicada en Vercel: https://onboardingneix.vercel.app/
Para entrar hay que iniciar sesión con la cuenta de Microsoft de Neix (@neix.com.ar). Es el mismo esquema que el Hub de Productos.

## Cómo funciona el ingreso
- `middleware.js` controla cada pedido: sin sesión, manda a la pantalla de entrada (`/api/auth/ingresar`).
- `/api/auth/login` abre la ventana de Microsoft; `/api/auth/callback` valida la cuenta y deja la sesión abierta hasta las 4 de la mañana.
- `/api/auth/yo` devuelve el nombre y el mail, para que la guía salude por el nombre. `/api/auth/logout` cierra la sesión.
- Solo entran cuentas del directorio de Neix (@neix.com.ar); si `HABILITADOS` tiene mails, solo esos.

## Configuración (una vez)
1. **entra.microsoft.com › App registrations › Hub de Productos Neix** (se reutiliza la misma aplicación):
   - **Authentication › Web › Redirect URIs › Add URI**: `https://onboardingneix.vercel.app/api/auth/callback` › Save.
2. **Vercel › proyecto de la guía › Settings › Environment Variables** (Production):
   - `AZURE_CLIENT_SECRET` = el mismo secreto que usa el Hub de Productos (o uno nuevo de la misma aplicación).
   - `SESSION_SECRET` = un texto largo al azar (40 caracteres o más), distinto del Hub.
   - `HABILITADOS` = (opcional) mails que pueden entrar. Vacío: cualquier cuenta @neix.com.ar.
3. Volver a publicar (Deployments › Redeploy).

Si se usa otra aplicación de Entra, cargar también `AZURE_CLIENT_ID` y `AZURE_TENANT_ID`.
El secreto de Microsoft vence: renovarlo antes en Entra y actualizarlo en los dos proyectos.
