/**
 * Configuración de desarrollo (ng serve).
 * apiUrl vacío: las peticiones van a /api/... y el proxy de Angular (proxy.conf.json)
 * las reenvía al API, así no hace falta CORS mientras se desarrolla.
 */
export const environment = {
  production: false,
  apiUrl: '',
  apiPublica: 'https://pos-abarrotes-api.onrender.com',
};
