# Habilitar CORS en el API (pos-abarrotes-api)

El API actual **no tiene CORS configurado**. En desarrollo no importa porque `ng serve` usa un
proxy (`proxy.conf.mjs`), pero cuando el front se publique en su propio dominio (Render, Vercel,
Netlify…) el navegador bloqueará las peticiones si el API no lo permite.

1. Copia `CorsConfig.java` a `src/main/java/com/ipn/mx/posabarrotes/config/` del repositorio del API.
2. Agrega esta línea a `src/main/resources/application.properties`:

   ```properties
   # Orígenes permitidos para el front (separados por comas)
   app.cors.origenes=${CORS_ORIGINS:http://localhost:4200}
   ```

3. En Render (servicio del API → Environment) agrega la variable:

   ```
   CORS_ORIGINS=http://localhost:4200,https://<tu-sitio>.netlify.app
   ```

4. Haz commit, push y espera el redeploy.
