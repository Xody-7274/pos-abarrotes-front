/** Configuración de producción (ng build). El API debe permitir CORS para el dominio del front. */
export const environment = {
  production: true,
  /** Base de las peticiones al API. */
  apiUrl: 'https://pos-abarrotes-api.onrender.com',
  /** Dirección pública del API (enlace a Swagger). */
  apiPublica: 'https://pos-abarrotes-api.onrender.com',
};
