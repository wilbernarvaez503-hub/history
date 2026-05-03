# Subir Nuestra historia a Netlify

Netlify sera el hosting de la app: se encarga de publicar `index.html`, `styles.css` y `app.js` en internet con HTTPS.

Importante: Netlify no es automaticamente la base de datos del album. Para que las fotos, notas y notificaciones funcionen entre ustedes dos, necesitas conectar un backend.

## Opcion recomendada

Usar:

- **Netlify** para publicar la app.
- **Supabase** para login, base de datos y fotos.
- **Firebase Cloud Messaging** u **OneSignal** para notificaciones push.

Tambien puedes usar:

- **Netlify** para publicar la app.
- **Firebase Firestore + Storage + Cloud Messaging** para datos, fotos y notificaciones.

## Publicar en Netlify

1. Crea una cuenta en Netlify.
2. Sube este proyecto a GitHub.
3. En Netlify, elige **Add new site**.
4. Conecta tu repositorio.
5. En la configuracion de build usa:

```text
Build command: dejar vacio
Publish directory: .
```

6. Deploy.

Netlify te dara un enlace parecido a:

```text
https://nuestra-historia.netlify.app
```

Para que el registro funcione, no hagas el deploy arrastrando solo los archivos HTML/CSS/JS. Necesitas deploy desde GitHub o con Netlify CLI para que Netlify instale `@netlify/blobs` y publique la carpeta `netlify/functions`.

El deploy debe incluir estos archivos:

```text
package.json
netlify.toml
netlify/functions/register.js
netlify/functions/pair.js
netlify/functions/profile.js
```

## Variables de entorno

Si usamos servicios externos, las claves privadas no deben ir en `app.js`.

En Netlify se agregan desde:

```text
Site configuration -> Environment variables
```

Ejemplos:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
ONESIGNAL_APP_ID
```

## Que falta para que sea compartida

Ya hay una primera conexion online con Netlify Functions:

- `/.netlify/functions/register` crea un perfil y devuelve un codigo.
- `/.netlify/functions/pair` conecta dos perfiles usando ese codigo.
- `/.netlify/functions/profile` consulta el perfil guardado.

Cada usuario debe crear su propio codigo. El campo **Anadir amigo/pareja con su codigo** sirve solo para pegar el codigo que te dio la otra persona.

Todavia falta mover el album completo fuera de `localStorage`. Para que ambos vean las mismas fotos/notas:

1. Crear usuarios para ti y tu novia.
2. Guardar notas y posiciones en una tabla online.
3. Subir fotos a almacenamiento online.
4. Leer los recuerdos desde la base de datos al abrir cada pagina.
5. Mandar una notificacion cuando alguien agregue algo nuevo.

## Mi recomendacion para el siguiente paso

La combinacion mas simple para ustedes seria:

```text
Netlify + Supabase
```

Supabase nos da login, base de datos en tiempo real y almacenamiento de fotos. Luego agregamos OneSignal o Firebase Cloud Messaging para las notificaciones.
