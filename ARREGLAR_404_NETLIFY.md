# Arreglar error 404 en Netlify

Si Netlify muestra **Pagina no encontrada** al abrir la URL principal, significa que el deploy no esta publicando el `index.html`.

## Revisa esto en Netlify

Entra a tu proyecto de Netlify y ve a:

```text
Project configuration -> Build & deploy -> Continuous deployment -> Build settings
```

La configuracion debe quedar asi:

```text
Base directory: dejar vacio
Build command: dejar vacio
Publish directory: .
Functions directory: netlify/functions
```

Si en tu repositorio los archivos estan dentro de una carpeta, por ejemplo:

```text
quiero-hacer-una-app-web-para/index.html
```

entonces usa:

```text
Base directory: quiero-hacer-una-app-web-para
Publish directory: .
```

## Revisa tu repositorio

En GitHub deben verse estos archivos en la carpeta que Netlify esta publicando:

```text
index.html
app.js
styles.css
package.json
netlify.toml
_redirects
netlify/functions/register.js
netlify/functions/pair.js
netlify/functions/profile.js
```

Si `index.html` no aparece ahi, Netlify no puede mostrar la app.

## Despues de corregirlo

1. Guarda la configuracion.
2. Ve a **Deploys**.
3. Toca **Trigger deploy**.
4. Elige **Clear cache and deploy site**.

Cuando termine, abre la URL otra vez.
