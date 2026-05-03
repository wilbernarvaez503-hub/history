const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

admin.initializeApp();

exports.notifyNewMemory = onDocumentCreated("albums/main/memories/{memoryId}", async (event) => {
  const memory = event.data.data();
  const tokensSnapshot = await admin.firestore().collection("notificationTokens").get();
  const tokens = tokensSnapshot.docs.map((doc) => doc.data().token).filter(Boolean);

  if (tokens.length === 0) return;

  await admin.messaging().sendEachForMulticast({
    tokens,
    notification: {
      title: "Nuevo recuerdo en Nuestra historia",
      body: memory.type === "photo" ? "Se agrego una foto nueva." : "Se agrego una nota nueva.",
    },
    webpush: {
      fcmOptions: {
        link: "https://TU_PROYECTO.web.app",
      },
    },
  });
});
