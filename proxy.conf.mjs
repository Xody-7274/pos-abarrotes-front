/**
 * Proxy de desarrollo (ng serve): reenvía /api/** al API publicado en Render.
 * Se quita el encabezado Origin para que la petición llegue como si viniera del mismo servidor
 * y no dependa de la configuración CORS del API.
 */
export default {
  '/api': {
    target: process.env.API_URL ?? 'https://pos-abarrotes-api.onrender.com',
    secure: true,
    changeOrigin: true,
    logLevel: 'info',
    configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
  },
};
