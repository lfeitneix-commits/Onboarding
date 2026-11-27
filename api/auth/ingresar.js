// GET /api/auth/ingresar?next=/ruta  ->  pantalla de entrada (botón "Entrar con Microsoft")
import { enviarPagina } from "../../lib/pagina.js";

export default function handler(req, res) {
  const url = new URL(req.url, "https://x");
  let destino = url.searchParams.get("next") || "/";
  if (!destino.startsWith("/") || destino.startsWith("//")) destino = "/";
  enviarPagina(res, 200, {
    eyebrow: "Onboarding Neix",
    titulo: "Bienvenida a Neix",
    texto: "Entrá con tu cuenta de Neix para hacer el recorrido y consultar el directorio, el glosario y los productos.",
    boton: { href: "/api/auth/login?next=" + encodeURIComponent(destino), texto: "Entrar con Microsoft", microsoft: true },
    nota: "Usá tu cuenta @neix.com.ar. La sesión dura hasta el final del día.",
    links: [{ href: "/api/auth/login?cuenta=1&next=" + encodeURIComponent(destino), texto: "Entrar con otra cuenta" }],
  });
}
