# Notificaciones reales entre ustedes

La app actual funciona localmente. Eso significa que puede mostrar avisos en el navegador donde se activa el permiso, pero no puede avisarle a tu novia desde tu computadora si ella esta en otro dispositivo.

Para que ella reciba una notificacion cuando tu entres o agregues algo, necesitas esta estructura:

```text
Tu navegador
  -> guarda foto/nota en Firebase
  -> Firebase detecta el cambio
  -> Firebase Cloud Messaging manda notificacion
  -> celular o navegador de ella recibe el aviso
```

## Servicios recomendados

- **Firebase Hosting** para publicar la app.
- **Firebase Firestore** para guardar paginas, notas y datos.
- **Firebase Storage** para guardar fotos.
- **Firebase Cloud Messaging** para enviar notificaciones.
- **Firebase Functions** para mandar el aviso cuando alguien agregue algo.

## Codigo base de la funcion

Este ejemplo va en una carpeta de Firebase Functions, no dentro del `app.js` actual:

```js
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
  });
});
```

## Que faltaria conectar

1. Que cada uno active notificaciones desde su navegador.
2. Guardar el token de cada dispositivo en `notificationTokens`.
3. Guardar cada nueva foto o nota en `albums/main/memories`.
4. Publicar la app con HTTPS, porque las notificaciones push lo necesitan.

Cuando quieras hacer la version online, lo mejor es migrar este proyecto a Firebase paso por paso.
