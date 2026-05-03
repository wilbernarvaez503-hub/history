# Nuestra historia

Una app web tipo album para guardar fotos y notas en 100 paginas.

## Como usarla en Visual Studio Code

1. Abre esta carpeta en VS Code.
2. Instala la extension **Live Server** si quieres verla como pagina web local.
3. Haz clic derecho en `index.html` y elige **Open with Live Server**.

Tambien puedes abrir `index.html` directamente en el navegador.

## Que incluye

- Pantalla inicial con el titulo "Nuestra historia".
- Animacion de libro abriendose.
- 100 paginas para recuerdos.
- Boton `+` para agregar fotos o textos.
- Fotos multiples en una sola subida.
- Recuerdos arrastrables para colocarlos donde quieras.
- Margen automatico alrededor de fotos y textos.
- Animacion de pagina al avanzar o retroceder.
- Guardado automatico en el navegador con `localStorage`.
- Boton para activar notificaciones del navegador.
- Registro con codigo para conectar amigo/pareja usando Netlify Functions.

## Nota importante

Las fotos se guardan dentro del navegador donde uses la app. Para una version que funcione entre dos celulares o computadoras y comparta recuerdos en internet, el siguiente paso seria agregar una base de datos y login.

Para subirla a internet con Netlify, revisa `NETLIFY_ONLINE.md`. Tambien deje `netlify.toml` listo para publicar esta app como sitio estatico.

Si luego quieres usar Firebase como backend de datos/notificaciones, tambien esta `FIREBASE_ONLINE.md`.

Si Netlify muestra **Pagina no encontrada**, revisa `ARREGLAR_404_NETLIFY.md`.

## Registro y codigo de pareja

Al subir esta version a Netlify, cada persona tiene su propio codigo:

1. Entra a la app.
2. Escribe tu nombre y toca **Crear mi codigo**.
3. Copia tu codigo.
4. Tu novia entra a la misma URL.
5. Ella tambien crea su propio codigo.
6. Ella pega tu codigo donde dice **Anadir amigo/pareja con su codigo**. Tambien puede pasarte su codigo y tu lo pegas en tu app.

Eso conecta sus perfiles en Netlify. El siguiente paso es usar esa conexion para guardar el album completo online.

## Sobre las notificaciones para tu novia

El boton **Activar avisos** permite que este navegador muestre notificaciones cuando se abra el album o se agregue algo.

Para que a ella le llegue una notificacion en su propio celular/computadora aunque no este usando tu navegador, necesitas publicar la app y conectarla a un servicio como Firebase:

1. Crear un proyecto en Firebase.
2. Guardar las fotos/notas en Firestore o Storage.
3. Activar Firebase Cloud Messaging.
4. Guardar el token de notificacion de tu novia cuando ella entre a la app.
5. Enviar una notificacion a ese token cuando tu agregues una foto o una nota.

Eso ya seria la version compartida online del album.
