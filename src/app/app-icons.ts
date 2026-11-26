import { addIcons } from 'ionicons';
import {
  add, addCircleOutline, alertCircleOutline, arrowForward, arrowForwardOutline,
  barChart, barChartOutline, calendar, calendarClearOutline, calendarOutline, cameraOutline,
  checkmark, checkmarkCircle, checkmarkCircleOutline, checkmarkDoneOutline, checkmarkOutline,
  chevronBackOutline, chevronDownCircleOutline, chevronForwardOutline, closeCircle, closeOutline,
  downloadOutline, flagOutline, flame, flameOutline, flashOutline, handLeftOutline, home, homeOutline,
  imageOutline, informationCircleOutline, languageOutline, layersOutline, leafOutline,
  notificationsOutline, phonePortraitOutline, refreshOutline, ribbonOutline, searchOutline, settings, shareOutline, settingsOutline,
  sparklesOutline, time, timeOutline, todayOutline, trash, trophyOutline
} from 'ionicons/icons';

/** Registra solo los íconos que usa la app (van en el bundle y funcionan offline). */
export function registerAppIcons(): void {
  addIcons({
    add, addCircleOutline, alertCircleOutline, arrowForward, arrowForwardOutline,
    barChart, barChartOutline, calendar, calendarClearOutline, calendarOutline, cameraOutline,
    checkmark, checkmarkCircle, checkmarkCircleOutline, checkmarkDoneOutline, checkmarkOutline,
    chevronBackOutline, chevronDownCircleOutline, chevronForwardOutline, closeCircle, closeOutline,
    downloadOutline, flagOutline, flame, flameOutline, flashOutline, handLeftOutline, home, homeOutline,
    imageOutline, informationCircleOutline, languageOutline, layersOutline, leafOutline,
    notificationsOutline, phonePortraitOutline, refreshOutline, ribbonOutline, searchOutline, settings, shareOutline, settingsOutline,
    sparklesOutline, time, timeOutline, todayOutline, trash, trophyOutline
  });
}
