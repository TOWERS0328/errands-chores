# Errands & Chores: documentación del proyecto

**Versión**: 1.0.0 · **Tipo**: PWA (Progressive Web App)

## Resumen

| Aspecto | Detalle |
|---|---|
| Framework | Ionic 8 + Angular 20 (standalone, `@ionic/angular/standalone`) |
| Plataforma | Web / PWA instalable (Angular Service Worker) |
| Almacenamiento | IndexedDB vía `@ionic/storage-angular` (tareas) + `localStorage` (preferencias) |
| Idiomas | Español e inglés (detecta el idioma del navegador la primera vez) |
| Temas | 5: Claro, Oscuro, Rosé, Bosque, Latte |
| Tipografía | Títulos: Bricolage Grotesque (`--font-display`); texto: Inter. Ambas empaquetadas con @fontsource (sin fuentes remotas, funcionan offline) |
| APIs web | Notifications, Vibration, File input + Canvas (fotos), `beforeinstallprompt` |

## Estructura

```
src/
├── main.ts                     Bootstrap, service worker, migración de datos de la versión Capacitor
├── index.html                  Metadatos PWA (manifest, theme-color, iOS)
├── global.scss / theme/        Estilos globales y variables de los 5 temas
└── app/
    ├── app.component.ts        <ion-app>, registro de íconos usados, init de PWA
    ├── app.routes.ts           Rutas + guards de onboarding
    ├── app-icons.ts            Registro de los íconos que usa la app
    ├── core/
    │   ├── motion.ts                    Curvas, resorte y "reducir movimiento" para Motion
    │   ├── guards/onboarding-guard.ts   onboardingGuard / skipOnboardingGuard
    │   ├── models/task.model.ts         Task, Priority, Tag
    │   └── services/
    │       ├── task.ts              CRUD de tareas (BehaviorSubject + IndexedDB)
    │       ├── task-actions.ts      Completar / posponer / eliminar con toast "Deshacer"
    │       ├── task-modal.service.ts Abre el formulario de crear/editar
    │       ├── storage.ts           Persistencia en IndexedDB
    │       ├── notification.ts      Recordatorios con la Notifications API
    │       ├── language.ts          Traducciones en/es, locale y formatos de fecha
    │       ├── theme.ts             Tema activo (data-theme en <body> + theme-color)
    │       ├── app-settings.ts      Hora predeterminada, estado del onboarding
    │       ├── photo.ts             Selección y compresión de fotos
    │       ├── haptic.ts            Vibración (navigator.vibrate)
    │       └── pwa.ts               Instalación y aviso de nuevas versiones
    ├── pages/
    │   ├── onboarding/   Bienvenida + elección de tema (solo la primera vez)
    │   ├── tabs/         Barra inferior + botón flotante "+"
    │   ├── home/         Tareas pendientes, filtros, panel de avisos
    │   ├── calendar/     Calendario mensual, historial, búsqueda, modal del día
    │   ├── stats/        Racha, semana, tasa de completado, por prioridad, logros
    │   ├── settings/     Tema, notificaciones, hora predeterminada, idioma, instalar
    │   └── create-task/  Formulario por pasos (crear y editar)
    ├── shared/
    │   ├── task-card/, swipe-actions/, empty-state/, skeleton-card/
    │   ├── datetime-picker/        Hoja con ion-datetime (fecha u hora)
    │   ├── language-picker/, notification-settings/
    │   └── pipes/                  translate, localDate
    └── testing/test-providers.ts   Providers comunes para las pruebas
public/                         manifest.webmanifest, íconos, favicon
ngsw-config.json                Caché del service worker
```

## Flujo principal

1. **Primera visita** → `/onboarding` (elegir tema → "Comenzar"). Se guarda `hasSeenOnboarding` y las siguientes visitas entran directo a `/tabs/home`.
2. **Crear tarea**: botón "+" → título → prioridad, fecha y hora (por defecto, la *hora predeterminada* de Ajustes) → fotos opcionales → guardar.
3. **Editar**: tocar una tarjeta (inicio, calendario o modal del día) abre el formulario con los datos. Si la tarea está completada, permite "Marcar como pendiente".
4. **Deslizar** una tarjeta (dedo o mouse): → completar · ← posponer un día · ←← eliminar. Cada acción muestra un toast con "Deshacer".
5. **Avisos** (campana del inicio): tareas pendientes vencidas o que vencen hoy. "Limpiar" las oculta hasta que cambie su fecha.

## Recordatorios (limitación de la web)

`NotificationService` programa un `setTimeout` por tarea pendiente con fecha futura y al vencer muestra la notificación desde el service worker (`registration.showNotification`). Al abrir la app se reprograman todos.

- Funcionan con la app **abierta o en segundo plano**. Con la app cerrada no llegan: haría falta un backend con Web Push (VAPID), que este proyecto no tiene.
- El permiso se pide **una sola vez**, al guardar la primera tarea con fecha futura, o desde Ajustes → Notificaciones.
- Al tocar la notificación se abre o enfoca la app (`onActionClick` del Angular Service Worker).

## Datos

| Dato | Dónde | Clave |
|---|---|---|
| Tareas (incluidas fotos en data URL) | IndexedDB (`_ionicstorage`) | `errands_tasks` |
| Tema | localStorage | `selected-app-theme` |
| Idioma | localStorage | `app_language` |
| Onboarding visto | localStorage | `hasSeenOnboarding` |
| Hora predeterminada | localStorage | `default_task_time` |
| Notificaciones activadas / ya preguntado | localStorage | `notifications_enabled`, `notifications_asked` |
| Avisos descartados | localStorage | `dismissed_alerts` |
| Ayuda de deslizar ya vista | localStorage | `swipe_hint_seen` |

`main.ts` migra las claves `CapacitorStorage.*` de la versión anterior, así quien ya usaba la app conserva su tema y no vuelve a ver el onboarding.

## Internacionalización

- Todas las cadenas están en `core/services/language.ts` (diccionarios `EN` y `ES`).
- En plantillas: `{{ 'clave' | translate }}` o `{{ 'clave' | translate: { n: 3 } }}`.
- Fechas: `{{ fecha | localDate:'dayLong' }}` con formatos por idioma (`dayLong`, `dayShort`, `monthYear`, `dateTime`, `time`).
- En español la semana empieza en lunes (calendario y gráfico semanal).

Para agregar un texto: añade la clave en `EN` y en `ES` y úsala con el pipe.

## Movimiento

- **Librería**: [Motion](https://motion.dev) (`animate()`) para lo que necesita JS: el gesto de deslizar y la entrada de Estadísticas. Lo demás es CSS.
- **Curvas** (iguales en `global.scss` y `core/motion.ts`): `--ease-out` para entradas y salidas, `--ease-in-out` para movimiento en pantalla, `--ease-drawer` para paneles.
- **Deslizar**: la tarjeta sigue al dedo 1:1 con resistencia en los extremos. Al cruzar un umbral, el fondo toma el color de la acción y vibra. Al soltar, la tarjeta sale y la fila se cierra; si no llega al umbral, vuelve con un resorte que se puede interrumpir.
- **Estadísticas**: los números cuentan, las barras crecen y el progreso se llena, escalonados, en menos de 1 s.
- **No se animan** el cambio de pestaña ni los filtros (se usan decenas de veces al día). Las hojas y los toasts usan las animaciones nativas de Ionic.
- **Reducir movimiento**: se quitan desplazamientos y escalas, y se conservan los fundidos. En las pruebas, `disableMotionForTests()` hace que todo resuelva al instante.
- Las transiciones CSS nombran sus propiedades (nunca `transition: all`) y solo animan `transform`/`opacity`, salvo el alto de la fila al cerrarse.

## Temas

Variables CSS en `src/theme/variables.scss` y `src/global.scss`, seleccionadas con `body[data-theme="…"]`. `ThemeService` además actualiza `<meta name="theme-color">` para que la barra del sistema combine con el tema.

## PWA

- `ngsw-config.json`: precarga el shell de la app (JS/CSS/HTML) y cachea imágenes y fuentes bajo demanda; la app funciona offline después de la primera visita.
- `PwaService`: guarda el evento `beforeinstallprompt` para mostrar "Instalar app" en Ajustes. Busca versiones nuevas al arrancar, al volver a la app y cada hora mientras está visible; cuando hay una lista muestra un modal "Actualizar ahora / Más tarde". "Más tarde" no vuelve a preguntar en esa sesión, y el siguiente arranque abre la versión nueva. Si la caché queda inservible, pide recargar.
- Íconos generados en `public/icons/` (normales y *maskable*) + `apple-touch-icon`.

## Pruebas

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

Cubren: creación de cada página/componente, `TaskService` (crear, editar, completar, reabrir, eliminar/restaurar, posponer, persistencia), gestos de `SwipeActionsComponent` (un toque no ejecuta acciones; umbrales de completar, posponer y eliminar; el scroll vertical se ignora), `TaskCardComponent`, `LanguageService` y los guards de onboarding.

## Ideas pendientes

- Etiquetas/categorías (el modelo `Tag` existe pero no hay interfaz para crearlas).
- Recordatorios con la app cerrada (requiere backend con Web Push).
- Exportar e importar tareas (respaldo), ya que los datos viven solo en el dispositivo.
