import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { TaskModalService } from '../../core/services/task-modal.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [CommonModule, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, TranslatePipe]
})
export class TabsPage {
  private taskModal = inject(TaskModalService);

  activeTab = 'home';

  private iconMap: Record<string, string> = {
    home: 'home',
    calendar: 'calendar',
    stats: 'bar-chart',
    settings: 'settings'
  };

  onTabChange(event: { tab: string }) {
    this.activeTab = event.tab;
  }

  getIcon(tab: string): string {
    const baseIcon = this.iconMap[tab] || tab;
    return this.activeTab === tab ? baseIcon : `${baseIcon}-outline`;
  }

  openCreateTask(): void {
    this.taskModal.openCreateTask();
  }
}
