const crypto = require("crypto");
const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return response(405, { error: "Metodo no permitido." });

  try {
    const body = JSON.parse(event.body || "{}");
    const userId = String(body.userId || "").trim();
    const code = normalizeCode(body.code);

    if (!userId || !code) return response(400, { error: "Faltan datos para conectar." });

    const store = getStore("nuestra-historia");
    const currentUser = await store.get(`user:${userId}`, { type: "json" });
    const codeRecord = await store.get(`code:${code}`, { type: "json" });

    if (!currentUser) return response(404, { error: "Primero registrate." });
    if (!codeRecord) return response(404, { error: "Ese codigo no existe." });
    if (codeRecord.userId === userId) return response(400, { error: "No puedes conectarte contigo mismo." });

    const partner = await store.get(`user:${codeRecord.userId}`, { type: "json" });
    if (!partner) return response(404, { error: "No encontramos a esa persona." });

    const coupleId = currentUser.coupleId || partner.coupleId || crypto.randomUUID();
    const connectedAt = new Date().toISOString();
    const nextCurrentUser = { ...currentUser, partnerId: partner.id, coupleId, connectedAt };
    const nextPartner = { ...partner, partnerId: currentUser.id, coupleId, connectedAt };

    await store.setJSON(`user:${currentUser.id}`, nextCurrentUser);
    await store.setJSON(`user:${partner.id}`, nextPartner);
    await store.setJSON(`couple:${coupleId}`, {
      id: coupleId,
      users: [currentUser.id, partner.id],
      createdAt: connectedAt,
    });

    return response(200, {
      user: nextCurrentUser,
      partner: {
        id: nextPartner.id,
        name: nextPartner.name,
      },
    });
  } catch (error) {
    console.error("pair failed", error);
    return response(500, {
      error: getFriendlyError(error, "No se pudo conectar la pareja."),
    });
  }
};

function normalizeCode(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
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
