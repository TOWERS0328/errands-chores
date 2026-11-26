import { Injectable } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { BehaviorSubject } from 'rxjs';

// Datos de formato (días, meses) para las fechas en español
registerLocaleData(localeEs, 'es');

export type AppLanguage = 'en' | 'es';

export interface LanguageConfig {
  id: AppLanguage;
  name: string;
  flag: string;
  locale: string;
}

type Dictionary = Record<string, string>;

const EN: Dictionary = {
  // Común
  'common.cancel': 'Cancel',
  'common.done': 'Done',
  'common.ok': 'OK',
  'common.close': 'Close',
  'common.today': 'Today',
  'common.tomorrow': 'Tomorrow',
  'common.yesterday': 'Yesterday',
  'common.noDate': 'No date',
  'common.undo': 'Undo',

  'priority.high': 'High',
  'priority.medium': 'Medium',
  'priority.low': 'Low',

  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.rose': 'Rosé',
  'theme.forest': 'Forest',
  'theme.latte': 'Latte',
  'theme.select': 'Select {name} theme',

  // Tabs
  'tabs.home': 'Home',
  'tabs.calendar': 'Calendar',
  'tabs.stats': 'Stats',
  'tabs.settings': 'Settings',
  'tabs.addTask': 'Add task',

  // Onboarding
  'onboarding.tagline': 'Your day, organized.',
  'onboarding.start': 'Get started',
  'onboarding.chooseTheme': 'Choose your theme',

  // Home
  'home.greeting.morning': 'Good morning',
  'home.greeting.afternoon': 'Good afternoon',
  'home.greeting.evening': 'Good evening',
  'home.empty.all': "You're all caught up!",
  'home.empty.today': 'No tasks for today',
  'home.empty.highPriority': 'No high priority tasks',
  'home.emptyMessage.all': 'Enjoy your day. Your to-do list is completely clear.',
  'home.emptyMessage.today': 'Enjoy your free day!',
  'home.emptyMessage.highPriority': 'Great! No urgent tasks pending.',
  'home.addTask': 'Add a new task',
  'home.filters.all': 'All',
  'home.filters.today': 'Today',
  'home.filters.highPriority': 'High Priority',
  'home.alerts': 'Alerts',
  'home.alertsButton': 'Show alerts',
  'home.clearAll': 'Clear all',
  'home.caughtUp': "You're all caught up",
  'install.title': 'Install Errands & Chores',
  'install.body': 'Open it from your home screen like any app. It works offline.',
  'install.button': 'Install',
  'install.iosBody': 'On iPhone: tap Share in Safari, then "Add to Home Screen".',
  'install.dismiss': 'Dismiss',
  'home.alert.overdue': '"{title}" is overdue',
  'home.alert.today': '"{title}" is due today',
  'home.pullToRefresh': 'Pull to refresh',
  'home.refreshing': 'Refreshing...',

  // Acciones sobre tareas
  'swipe.done': 'Done',
  'swipe.later': 'Later',
  'swipe.delete': 'Delete',
  'swipe.hint': '→ done · ← later · ←← delete',
  'task.deleted': 'Task deleted',
  'task.completed': 'Task completed',
  'task.postponed': 'Moved to tomorrow',

  // Calendario
  'calendar.title': 'Calendar',
  'calendar.today': 'Today',
  'calendar.search': 'Search tasks...',
  'calendar.searchLabel': 'Search tasks',
  'calendar.prevMonth': 'Previous month',
  'calendar.nextMonth': 'Next month',
  'calendar.history': 'Task history',
  'calendar.all': 'All',
  'calendar.noMatches': 'No matches found',
  'calendar.tryDifferent': 'Try a different search term',
  'calendar.noTasksYet': 'No tasks yet',
  'calendar.createFirst': 'Create your first task to see it here',
  'calendar.back': 'Back to history',
  'calendar.tasks': 'tasks',
  'calendar.doneCount': 'done',
  'calendar.clearSchedule': 'A clear schedule',
  'calendar.noTasks': 'No tasks scheduled for this day.',
  'calendar.addTask': '+ Add task',
  'calendar.noTasksDay': 'No tasks for this day',
  'calendar.noTime': 'No time',
  'calendar.doneBadge': 'Done',

  // Estadísticas
  'stats.title': 'Productivity',
  'stats.subtitle': '{n} tasks done this month',
  'stats.subtitleOne': '1 task done this month',
  'stats.streak': 'Current Streak',
  'stats.days': 'days',
  'stats.day': 'day',
  'stats.streakStart': 'Complete a task today to start your streak',
  'stats.weekEmpty': 'No tasks completed this week yet',
  'stats.monthEmpty': 'Create tasks to see your progress this month',
  'stats.best': 'Best: {n}',
  'stats.weekChart': 'This Week',
  'stats.onDay': '{n} on {day}',
  'stats.tasks': 'tasks',
  'stats.completionRate': 'Completion Rate',
  'stats.completed': 'completed this month',
  'stats.onFire': 'On fire!',
  'stats.byPriority': 'By Priority',
  'stats.achievements': 'Achievements',
  'ach.first': 'First Task',
  'ach.speed': 'Speed Demon',
  'ach.streak': 'Bullseye',
  'ach.champion': 'Champion',

  // Crear / editar tarea
  'task.create': 'Create Task',
  'task.edit': 'Edit Task',
  'task.progress': 'Progress',
  'task.step1': "What's the task?",
  'task.titlePh': 'What needs to be done?',
  'task.descPh': 'Add details... (optional)',
  'task.continue': 'Continue',
  'task.step2': 'Priority & deadline',
  'task.step2sub': 'Setting up the details',
  'task.date': 'Date',
  'task.time': 'Time',
  'task.step3': 'Photos & notes',
  'task.optional': 'optional',
  'task.addPhotos': 'Add photos',
  'task.optionalExtras': 'Optional extras',
  'task.save': 'Save',
  'task.readyToSave': 'Ready to save',
  'task.almost': 'Almost there',
  'task.saveBtn': 'Save Task',
  'task.updateBtn': 'Update Task',
  'task.selectDate': 'Select date',
  'task.selectTime': 'Select time',
  'task.removePhoto': 'Remove photo',
  'task.attachedPhoto': 'Attached photo',
  'task.markPending': 'Mark as pending',

  // Ajustes
  'settings.title': 'Settings',
  'settings.appearance': 'Appearance',
  'settings.preferences': 'Preferences',
  'settings.notifications': 'Notifications',
  'settings.defaultTime': 'Default task time',
  'settings.language': 'Language',
  'settings.app': 'App',
  'settings.install': 'Install app',
  'settings.about': 'About',
  'settings.aboutText': 'Your day, organized. Version {v}.',
  'settings.enabled': 'Enabled',
  'settings.disabled': 'Disabled',

  // Notificaciones
  'notif.title': 'Notifications',
  'notif.toggle': 'Reminders',
  'notif.toggleDesc': 'Get notified when a task is due',
  'notif.info': 'Enable notifications to get reminded about your pending tasks.',
  'notif.webLimit': 'Reminders arrive while the app is open or running in the background. If it is fully closed, the browser cannot deliver them.',
  'notif.unsupported': "This browser doesn't support notifications. On iPhone, add the app to your Home Screen first.",
  'notif.disableTitle': 'Disable notifications?',
  'notif.disableMsg': "You won't receive task reminders anymore.",
  'notif.disable': 'Disable',
  'notif.enabledTitle': 'Notifications enabled',
  'notif.enabledMsg': 'You will now receive task reminders!',
  'notif.deniedTitle': 'Notifications blocked',
  'notif.deniedMsg': "Allow notifications for this site in your browser's settings to receive reminders.",
  'notif.askTitle': 'Enable reminders?',
  'notif.askMsg': 'Allow notifications to get reminded when tasks are due.',
  'notif.notNow': 'Not now',
  'notif.enable': 'Enable',
  'notif.reminderTitle': '⏰ Task reminder',
  'notif.reminderBody': '"{title}" is due now!',

  // Actualizaciones de la PWA
  'update.title': 'New version available',
  'update.message': 'The app has improvements ready. Updating takes a few seconds and your tasks are kept.',
  'update.now': 'Update now',
  'update.later': 'Later',
  'update.broken': 'The app needs to reload to keep working properly.',
  'update.reload': 'Reload'
};

const ES: Dictionary = {
  'common.cancel': 'Cancelar',
  'common.done': 'Listo',
  'common.ok': 'OK',
  'common.close': 'Cerrar',
  'common.today': 'Hoy',
  'common.tomorrow': 'Mañana',
  'common.yesterday': 'Ayer',
  'common.noDate': 'Sin fecha',
  'common.undo': 'Deshacer',

  'priority.high': 'Alta',
  'priority.medium': 'Media',
  'priority.low': 'Baja',

  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',
  'theme.rose': 'Rosé',
  'theme.forest': 'Bosque',
  'theme.latte': 'Latte',
  'theme.select': 'Elegir tema {name}',

  'tabs.home': 'Inicio',
  'tabs.calendar': 'Calendario',
  'tabs.stats': 'Estadísticas',
  'tabs.settings': 'Ajustes',
  'tabs.addTask': 'Agregar tarea',

  'onboarding.tagline': 'Tu día, organizado.',
  'onboarding.start': 'Comenzar',
  'onboarding.chooseTheme': 'Elige tu tema',

  'home.greeting.morning': 'Buenos días',
  'home.greeting.afternoon': 'Buenas tardes',
  'home.greeting.evening': 'Buenas noches',
  'home.empty.all': '¡Todo al día!',
  'home.empty.today': 'No hay tareas para hoy',
  'home.empty.highPriority': 'No hay tareas prioritarias',
  'home.emptyMessage.all': 'Disfruta tu día. Tu lista de tareas está completamente vacía.',
  'home.emptyMessage.today': '¡Disfruta tu día libre!',
  'home.emptyMessage.highPriority': '¡Genial! No hay tareas urgentes pendientes.',
  'home.addTask': 'Agregar nueva tarea',
  'home.filters.all': 'Todas',
  'home.filters.today': 'Hoy',
  'home.filters.highPriority': 'Alta prioridad',
  'home.alerts': 'Avisos',
  'home.alertsButton': 'Ver avisos',
  'home.clearAll': 'Limpiar',
  'home.caughtUp': 'Estás al día',
  'install.title': 'Instala Errands & Chores',
  'install.body': 'Ábrela desde tu pantalla de inicio como cualquier app. Funciona sin conexión.',
  'install.button': 'Instalar',
  'install.iosBody': 'En iPhone: toca Compartir en Safari y luego "Agregar a inicio".',
  'install.dismiss': 'Cerrar',
  'home.alert.overdue': '"{title}" está vencida',
  'home.alert.today': '"{title}" vence hoy',
  'home.pullToRefresh': 'Desliza para actualizar',
  'home.refreshing': 'Actualizando...',

  'swipe.done': 'Hecha',
  'swipe.later': 'Después',
  'swipe.delete': 'Eliminar',
  'swipe.hint': '→ hecha · ← después · ←← eliminar',
  'task.deleted': 'Tarea eliminada',
  'task.completed': 'Tarea completada',
  'task.postponed': 'Movida a mañana',

  'calendar.title': 'Calendario',
  'calendar.today': 'Hoy',
  'calendar.search': 'Buscar tareas...',
  'calendar.searchLabel': 'Buscar tareas',
  'calendar.prevMonth': 'Mes anterior',
  'calendar.nextMonth': 'Mes siguiente',
  'calendar.history': 'Historial de tareas',
  'calendar.all': 'Todas',
  'calendar.noMatches': 'Sin resultados',
  'calendar.tryDifferent': 'Prueba con otra búsqueda',
  'calendar.noTasksYet': 'Aún no hay tareas',
  'calendar.createFirst': 'Crea tu primera tarea para verla aquí',
  'calendar.back': 'Volver al historial',
  'calendar.tasks': 'tareas',
  'calendar.doneCount': 'hechas',
  'calendar.clearSchedule': 'Agenda libre',
  'calendar.noTasks': 'No hay tareas programadas para este día.',
  'calendar.addTask': '+ Agregar tarea',
  'calendar.noTasksDay': 'Sin tareas este día',
  'calendar.noTime': 'Sin hora',
  'calendar.doneBadge': 'Hecha',

  'stats.title': 'Productividad',
  'stats.subtitle': '{n} tareas hechas este mes',
  'stats.subtitleOne': '1 tarea hecha este mes',
  'stats.streak': 'Racha actual',
  'stats.days': 'días',
  'stats.day': 'día',
  'stats.streakStart': 'Completa una tarea hoy para empezar tu racha',
  'stats.weekEmpty': 'Aún no completas tareas esta semana',
  'stats.monthEmpty': 'Crea tareas para ver tu progreso del mes',
  'stats.best': 'Mejor: {n}',
  'stats.weekChart': 'Esta semana',
  'stats.onDay': '{n} el {day}',
  'stats.tasks': 'tareas',
  'stats.completionRate': 'Tasa de completado',
  'stats.completed': 'completadas este mes',
  'stats.onFire': '¡En racha!',
  'stats.byPriority': 'Por prioridad',
  'stats.achievements': 'Logros',
  'ach.first': 'Primera tarea',
  'ach.speed': 'Imparable',
  'ach.streak': 'Constancia',
  'ach.champion': 'Campeón',

  'task.create': 'Nueva tarea',
  'task.edit': 'Editar tarea',
  'task.progress': 'Progreso',
  'task.step1': '¿Cuál es la tarea?',
  'task.titlePh': '¿Qué hay que hacer?',
  'task.descPh': 'Agrega detalles... (opcional)',
  'task.continue': 'Continuar',
  'task.step2': 'Prioridad y fecha',
  'task.step2sub': 'Configurando los detalles',
  'task.date': 'Fecha',
  'task.time': 'Hora',
  'task.step3': 'Fotos y notas',
  'task.optional': 'opcional',
  'task.addPhotos': 'Agregar fotos',
  'task.optionalExtras': 'Extras opcionales',
  'task.save': 'Guardar',
  'task.readyToSave': 'Lista para guardar',
  'task.almost': 'Ya casi',
  'task.saveBtn': 'Guardar tarea',
  'task.updateBtn': 'Actualizar tarea',
  'task.selectDate': 'Elegir fecha',
  'task.selectTime': 'Elegir hora',
  'task.removePhoto': 'Quitar foto',
  'task.attachedPhoto': 'Foto adjunta',
  'task.markPending': 'Marcar como pendiente',

  'settings.title': 'Ajustes',
  'settings.appearance': 'Apariencia',
  'settings.preferences': 'Preferencias',
  'settings.notifications': 'Notificaciones',
  'settings.defaultTime': 'Hora predeterminada',
  'settings.language': 'Idioma',
  'settings.app': 'App',
  'settings.install': 'Instalar app',
  'settings.about': 'Acerca de',
  'settings.aboutText': 'Tu día, organizado. Versión {v}.',
  'settings.enabled': 'Activadas',
  'settings.disabled': 'Desactivadas',

  'notif.title': 'Notificaciones',
  'notif.toggle': 'Recordatorios',
  'notif.toggleDesc': 'Recibe un aviso cuando venza una tarea',
  'notif.info': 'Activa las notificaciones para recordar tus tareas pendientes.',
  'notif.webLimit': 'Los recordatorios llegan mientras la app está abierta o en segundo plano. Si está totalmente cerrada, el navegador no puede enviarlos.',
  'notif.unsupported': 'Este navegador no admite notificaciones. En iPhone, primero agrega la app a la pantalla de inicio.',
  'notif.disableTitle': '¿Desactivar notificaciones?',
  'notif.disableMsg': 'Ya no recibirás recordatorios de tus tareas.',
  'notif.disable': 'Desactivar',
  'notif.enabledTitle': 'Notificaciones activadas',
  'notif.enabledMsg': '¡Ahora recibirás recordatorios de tus tareas!',
  'notif.deniedTitle': 'Notificaciones bloqueadas',
  'notif.deniedMsg': 'Permite las notificaciones para este sitio en los ajustes del navegador para recibir recordatorios.',
  'notif.askTitle': '¿Activar recordatorios?',
  'notif.askMsg': 'Permite las notificaciones para recibir un aviso cuando venzan tus tareas.',
  'notif.notNow': 'Ahora no',
  'notif.enable': 'Activar',
  'notif.reminderTitle': '⏰ Recordatorio',
  'notif.reminderBody': '¡"{title}" vence ahora!',

  'update.title': 'Nueva versión disponible',
  'update.message': 'La app tiene mejoras listas. Actualizar toma unos segundos y tus tareas se conservan.',
  'update.now': 'Actualizar ahora',
  'update.later': 'Más tarde',
  'update.broken': 'La app necesita recargarse para seguir funcionando bien.',
  'update.reload': 'Recargar'
};

const TRANSLATIONS: Record<AppLanguage, Dictionary> = { en: EN, es: ES };

/** Formatos de fecha con nombre, adaptados a cada idioma. */
const DATE_FORMATS: Record<string, Record<AppLanguage, string>> = {
  dayLong: { en: 'EEEE, MMMM d', es: "EEEE, d 'de' MMMM" },
  dayShort: { en: 'EEE, MMM d', es: 'EEE d MMM' },
  monthYear: { en: 'MMMM yyyy', es: "MMMM 'de' yyyy" },
  dateTime: { en: 'MMM d, h:mm a', es: 'd MMM, HH:mm' },
  time: { en: 'h:mm a', es: 'HH:mm' },
  weekdayShort: { en: 'EEE', es: 'EEE' },
  weekdayLong: { en: 'EEEE', es: 'EEEE' },
  day: { en: 'd', es: 'd' }
};

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly STORAGE_KEY = 'app_language';

  readonly languages: LanguageConfig[] = [
    { id: 'en', name: 'English', flag: '🇺🇸', locale: 'en-US' },
    { id: 'es', name: 'Español', flag: '🇪🇸', locale: 'es' }
  ];

  private currentLanguageSubject = new BehaviorSubject<AppLanguage>(this.initialLanguage());
  currentLanguage$ = this.currentLanguageSubject.asObservable();

  constructor() {
    document.documentElement.lang = this.getCurrentLanguage();
  }

  private initialLanguage(): AppLanguage {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
    // Primera vez: usar el idioma del navegador
    return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  setLanguage(lang: AppLanguage): void {
    this.currentLanguageSubject.next(lang);
    localStorage.setItem(this.STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }

  getCurrentLanguage(): AppLanguage {
    return this.currentLanguageSubject.getValue();
  }

  /** Locale de Angular para formatear fechas ('en-US' o 'es'). */
  get locale(): string {
    return this.languages.find(l => l.id === this.getCurrentLanguage())!.locale;
  }

  getLanguageName(): string {
    return this.languages.find(l => l.id === this.getCurrentLanguage())?.name ?? 'English';
  }

  /** Formato de fecha con nombre (ver DATE_FORMATS) o un patrón literal. */
  dateFormat(name: string): string {
    return DATE_FORMATS[name]?.[this.getCurrentLanguage()] ?? name;
  }

  /** Traduce una clave; `{param}` se reemplaza con los valores de `params`. */
  translate(key: string, params?: Record<string, string | number>): string {
    const lang = this.getCurrentLanguage();
    let text = TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  }
}
