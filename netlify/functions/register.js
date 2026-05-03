const crypto = require("crypto");
const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return response(405, { error: "Metodo no permitido." });

  try {
    const body = JSON.parse(event.body || "{}");
    const name = String(body.name || "").trim().slice(0, 40);

    if (!name) return response(400, { error: "Escribe tu nombre." });

    const store = getStore("nuestra-historia");
    const userId = crypto.randomUUID();
    const code = await createUniqueCode(store);
    const user = {
      id: userId,
      name,
      code,
      partnerId: null,
      coupleId: null,
      createdAt: new Date().toISOString(),
    };

    await store.setJSON(`user:${userId}`, user);
    await store.setJSON(`code:${code}`, { userId });

    return response(200, { user });
  } catch (error) {
    console.error("register failed", error);
    return response(500, {
      error: getFriendlyError(error, "No se pudo crear el perfil."),
    });
  }
};

async function createUniqueCode(store) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = `NH-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const existing = await store.get(`code:${code}`, { type: "json" });
    if (!existing) return code;
  }

  throw new Error("No se pudo generar codigo unico.");
}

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
