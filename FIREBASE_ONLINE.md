# Subir Nuestra historia a internet

Esta es la ruta para que el album funcione entre los dos y pueda mandar notificaciones reales.

## 1. Crear el proyecto

1. Entra a Firebase Console.
2. Crea un proyecto llamado, por ejemplo, `nuestra-historia`.
3. Agrega una app web dentro del proyecto.
4. Copia la configuracion que Firebase te da.

## 2. Crear la configuracion local

1. Duplica `.firebaserc.example` y renombralo como `.firebaserc`.
2. Cambia `TU_ID_DE_PROYECTO_FIREBASE` por el ID real de tu proyecto.
3. Duplica `firebase-config.example.js` y renombralo como `firebase-config.js`.
4. Pega ahi los datos reales de tu app web.

No subas `firebase-config.js` a repositorios publicos si no quieres exponer esos datos.

## 3. Instalar herramientas

En la terminal de VS Code:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting firestore storage functions
```

Cuando pregunte por la carpeta publica, usa:

```text
.
```

Si pregunta si quieres sobrescribir `firebase.json`, responde que no.

## 4. Publicar la web

```bash
firebase deploy --only hosting
```

Firebase te dara un enlace tipo:

```text
https://tu-proyecto.web.app
```

Ese es el enlace que podrias compartirle a tu novia.

## 5. Para que los datos se compartan

La app actual todavia guarda recuerdos en el navegador. El siguiente cambio de codigo es conectar:

- Firestore para guardar paginas, posiciones y textos.
- Storage para guardar fotos.
- Authentication para que solo ustedes dos entren.

## 6. Para notificaciones reales

Las notificaciones push necesitan:

- HTTPS, que Firebase Hosting ya trae.
- Firebase Cloud Messaging.
- Un service worker llamado `firebase-messaging-sw.js`.
- Guardar el token del dispositivo de cada uno.
- Una Cloud Function que mande el aviso cuando se cree un recuerdo.

Firebase Hosting sirve contenido con SSL/HTTPS, y Firebase Cloud Messaging para web usa Push API y service workers, por eso este camino encaja bien para la app.
