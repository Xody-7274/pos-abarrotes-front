/** Igual que proxy.conf.mjs, pero hacia el API corriendo en local (./mvnw spring-boot:run). */
export default {
  '/api': {
    target: process.env.API_URL ?? 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
    logLevel: 'info',
    configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
  },
};
