# Errands & Chores

PWA para organizar tareas y pendientes del día. Hecha con **Ionic 8 + Angular 20** (componentes standalone); funciona offline y se puede instalar en el celular o en el escritorio.

Documentación técnica completa: [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md).

## Requisitos

- Node.js 20+ y npm

## Comandos

```bash
npm install        # instalar dependencias
npm start          # servidor de desarrollo en http://localhost:4200 (sin service worker)
npm run build      # build de producción en www/ (con service worker)
npm test           # pruebas unitarias (Karma + Chrome)
npm run lint       # ESLint
```

Para probar la PWA (instalación, modo offline, notificaciones), sirve la build de producción por HTTPS o en `localhost`:

```bash
npm run build
npx http-server www -p 8080 --proxy http://localhost:8080?   # o cualquier servidor estático con fallback a index.html
```

## Despliegue

`www/` es un sitio estático. Sirve para cualquier hosting (Vercel, Netlify, Firebase Hosting, GitHub Pages…) siempre que:

1. Use **HTTPS** (obligatorio para service worker y notificaciones).
2. Redirija las rutas desconocidas a `index.html` (es una SPA: `/tabs/home`, `/onboarding`…).
3. No cachee `ngsw-worker.js` ni `ngsw.json` de forma agresiva, para que las actualizaciones lleguen.

## Qué hace y qué no (por ser web)

| Función | Cómo funciona en la PWA |
|---|---|
| Tareas y fotos | Se guardan en el dispositivo (IndexedDB); no hay cuenta ni sincronización |
| Fotos | Selector de archivos del sistema (en el celular ofrece cámara o galería); se comprimen a JPEG |
| Recordatorios | Notificaciones del navegador. **Solo llegan con la app abierta o en segundo plano**: sin un servidor de push, la web no puede despertar una app cerrada |
| Vibración | Web Vibration API: Android sí; iPhone no la soporta |
| Instalación | Chrome/Edge/Android: opción "Instalar app" en Ajustes. iPhone: Compartir → "Agregar a inicio" |
| Notificaciones en iPhone | Solo con la app instalada en la pantalla de inicio (iOS 16.4+) |
