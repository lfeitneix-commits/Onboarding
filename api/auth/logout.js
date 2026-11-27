// GET /api/auth/logout  ->  cierra solo la sesión de la guía (no la de Microsoft) y vuelve a la pantalla de entrada.
import { SESION, cookie } from "../../lib/auth.js";

export default function handler(req, res) {
  res.setHeader("Set-Cookie", cookie(SESION, "", 0));
  res.setHeader("Cache-Control", "no-store");
  res.writeHead(302, { Location: "/api/auth/ingresar" });
  res.end();
}
