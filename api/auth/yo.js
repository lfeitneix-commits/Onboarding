// GET /api/auth/yo  ->  quién está usando la guía ({email, nombre}), para saludar por el nombre. Sin sesión: 401.
import { SESION, verificar, leerCookie, habilitado } from "../../lib/auth.js";

export default async function handler(req, res) {
  const s = await verificar(leerCookie(req.headers.cookie, SESION));
  res.setHeader("Cache-Control", "no-store");
  if (!s || !habilitado(s.email)) return res.status(401).json({ error: "Sin sesión" });
  res.status(200).json({ email: s.email, nombre: s.nombre || "" });
}
