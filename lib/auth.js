// Acceso a la guía con la cuenta de Microsoft de Neix (Microsoft Entra ID). Mismo esquema que el Hub de Productos, con su propia aplicación.
// Lo usan middleware.js (controla cada pedido) y api/auth/* (inicio y cierre de sesión).
//
// Variables de entorno en Vercel (Settings › Environment Variables):
//   AZURE_CLIENT_ID      Application (client) ID de la aplicación "Onboarding Neix" en Entra (obligatorio)
//   AZURE_CLIENT_SECRET  secreto de esa misma aplicación (obligatorio)
//   SESSION_SECRET       texto largo al azar para firmar la sesión (obligatorio)
//   HABILITADOS          mails que pueden entrar, separados por coma (opcional; vacío = toda cuenta @neix.com.ar)
//   AZURE_TENANT_ID      (opcional: por defecto, el directorio de Neix)

export const CFG = {
  clientId: process.env.AZURE_CLIENT_ID || "",   // aplicación propia de la guía, separada del Hub de Productos
  tenantId: process.env.AZURE_TENANT_ID || "a719c112-0ddd-4fd9-9dc4-a92568a689c5",
  clientSecret: process.env.AZURE_CLIENT_SECRET || "",
  sessionSecret: process.env.SESSION_SECRET || "",
  dominio: (process.env.DOMINIO || "neix.com.ar").toLowerCase(),
};
export const SESION = "neix_onboarding";
export const ESTADO = "neix_onboarding_login";
// La sesión dura hasta las 4 de la mañana (hora de Argentina) siguiente, como en el Hub.
export function segundosHastaFinDelDia(ahora = Date.now()) {
  const d = new Date(ahora), fin = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 7);   // 04:00 ART = 07:00 UTC
  const vence = fin > ahora + 600000 ? fin : fin + 86400000;
  return Math.floor((vence - ahora) / 1000);
}

const lista = (v) => String(v || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
export const habilitado = (mail) => {
  mail = String(mail || "").toLowerCase();
  if (!mail.endsWith("@" + CFG.dominio)) return false;
  const h = lista(process.env.HABILITADOS);
  return !h.length || h.includes(mail);
};

/* ── Firma HMAC-SHA256 (Web Crypto: funciona en el middleware y en las funciones) ── */
const enc = new TextEncoder();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const desdeB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
let claveCache = null;
const clave = () => claveCache || (claveCache = crypto.subtle.importKey("raw", enc.encode(CFG.sessionSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]));

export async function firmar(datos) {
  const cuerpo = b64url(enc.encode(JSON.stringify(datos)));
  const firma = b64url(await crypto.subtle.sign("HMAC", await clave(), enc.encode(cuerpo)));
  return cuerpo + "." + firma;
}
export async function verificar(token) {
  if (!token || !CFG.sessionSecret) return null;
  const [cuerpo, firma] = String(token).split(".");
  if (!cuerpo || !firma) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await clave(), desdeB64url(firma), enc.encode(cuerpo));
    if (!ok) return null;
    const datos = JSON.parse(new TextDecoder().decode(desdeB64url(cuerpo)));
    if (!datos.exp || datos.exp <= Date.now() / 1000) return null;
    return datos;
  } catch { return null; }
}
export const decodificarJWT = (jwt) => JSON.parse(new TextDecoder().decode(desdeB64url(String(jwt).split(".")[1] || "")));
export const azar = () => b64url(crypto.getRandomValues(new Uint8Array(24)));

/* ── Cookies ── */
export function leerCookie(header, nombre) {
  const m = String(header || "").split(/;\s*/).find((c) => c.startsWith(nombre + "="));
  return m ? decodeURIComponent(m.slice(nombre.length + 1)) : "";
}
export const cookie = (nombre, valor, segundos) =>
  `${nombre}=${encodeURIComponent(valor)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${segundos}`;

/* ── Dirección pública de la guía (detrás del proxy de Vercel) ── */
export const origen = (req) => `https://${req.headers["x-forwarded-host"] || req.headers.host}`;

export const FALTA = "Falta configurar el acceso (AZURE_CLIENT_ID, AZURE_CLIENT_SECRET y SESSION_SECRET en Vercel).";
export const configurado = () => !!(CFG.clientId && CFG.clientSecret && CFG.sessionSecret);
export const sinConfig = (res) => { res.statusCode = 503; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end(FALTA); };
