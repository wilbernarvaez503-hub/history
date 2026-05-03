const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return response(405, { error: "Metodo no permitido." });

  try {
    const userId = event.queryStringParameters?.userId;
    if (!userId) return response(400, { error: "Falta el usuario." });

    const store = getStore("nuestra-historia");
    const user = await store.get(`user:${userId}`, { type: "json" });
    if (!user) return response(404, { error: "Perfil no encontrado." });

    let partner = null;
    if (user.partnerId) {
      const savedPartner = await store.get(`user:${user.partnerId}`, { type: "json" });
      if (savedPartner) partner = { id: savedPartner.id, name: savedPartner.name };
    }

    return response(200, { user, partner });
  } catch (error) {
    console.error("profile failed", error);
    return response(500, {
      error: getFriendlyError(error, "No se pudo cargar el perfil."),
    });
  }
};

function response(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(data),
  };
}

function getFriendlyError(error, fallback) {
  const message = String(error?.message || "");

  if (message.includes("siteID") || message.includes("token")) {
    return `Netlify Blobs no recibio las credenciales automaticas del sitio. Detalle: ${message}`;
  }

  if (message.includes("Cannot find module") || message.includes("@netlify/blobs")) {
    return "Falta instalar @netlify/blobs. Asegurate de subir package.json y desplegar desde GitHub o Netlify CLI.";
  }

  return `${fallback} Detalle: ${message || "revisa los logs de Functions en Netlify."}`;
}
