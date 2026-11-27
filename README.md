# Onboarding Neix

Guía de bienvenida para el equipo de Neix (`public/index.html`), publicada en Vercel: https://onboardingneix.vercel.app/
Para entrar hay que iniciar sesión con la cuenta de Microsoft de Neix (@neix.com.ar). Es el mismo esquema que el Hub de Productos.

## Cómo funciona el ingreso
- `middleware.js` controla cada pedido: sin sesión, manda a la pantalla de entrada (`/api/auth/ingresar`).
- `/api/auth/login` abre la ventana de Microsoft; `/api/auth/callback` valida la cuenta y deja la sesión abierta hasta las 4 de la mañana.
- `/api/auth/yo` devuelve el nombre y el mail, para que la guía salude por el nombre. `/api/auth/logout` cierra la sesión.
- Solo entran cuentas del directorio de Neix (@neix.com.ar); si `HABILITADOS` tiene mails, solo esos.

## Configuración (una vez)
La guía usa su **propia aplicación** de Entra, separada de la del Hub de Productos.

1. **entra.microsoft.com › App registrations › New registration**:
   - Name: `Onboarding Neix`.
   - Supported account types: *Accounts in this organizational directory only (Neix – Single tenant)*.
   - Redirect URI: plataforma **Web**, `https://onboardingneix.vercel.app/api/auth/callback` › Register.
   - En **Overview**, copiar el **Application (client) ID**.
   - **Certificates & secrets › Client secrets › New client secret** (24 meses) › copiar el **Value** (se ve una sola vez).
2. **Vercel › proyecto de la guía › Settings › Environment Variables** (Production):
   - `AZURE_CLIENT_ID` = el Application (client) ID de "Onboarding Neix".
   - `AZURE_CLIENT_SECRET` = el Value del secreto de "Onboarding Neix".
   - `SESSION_SECRET` = un texto largo al azar (40 caracteres o más), distinto del Hub.
   - `HABILITADOS` = (opcional) mails que pueden entrar. Vacío: cualquier cuenta @neix.com.ar.
3. Volver a publicar (Deployments › Redeploy).

El secreto de Microsoft vence: anotar la fecha y renovarlo antes en Entra (y actualizarlo en Vercel).
