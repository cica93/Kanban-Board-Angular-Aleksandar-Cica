import { Component, ComponentRef, computed, input, output, signal } from '@angular/core';
import { BADGE_COLOR_MAP, TASK_STATUSES, Task } from '@service/abstract.task.service';
import { SlicePipe } from '@angular/common';

import { User } from '@service/user.service';
import {
  ModalComponent,
  TooltipDirective,
  MenuButtonComponent,
  CardComponent,
  BadgeComponent,
  AvatarComponent,
  AvatarGroupComponent,
  ListItem,
} from 'cica-ui';

@Component({
  selector: 'app-task-card',
  styleUrl: './task-card.component.scss',
  imports: [
    AvatarGroupComponent,
    AvatarComponent,
    SlicePipe,
    TooltipDirective,
    CardComponent,
    MenuButtonComponent,
    BadgeComponent,
    SlicePipe,
  ],
  templateUrl: './task-card.component.html',
})
export class TaskCardComponent {
  isOpen = signal(false);
  task = input.required<Task>();
  protected selectedUser = signal<User | null>(null);
  protected userMenuEvent = signal<Event | null>(null);
  protected readonly maxVisibleImages = 5;
  protected TASK_STATUSES = TASK_STATUSES;

  readonly onDelete = output<void>();
  modal?: ComponentRef<ModalComponent>;
  readonly onEdit = output<void>();
  protected readonly taskSeverityClass = computed(() => {
    return BADGE_COLOR_MAP[this.task().taskPriority];
  });

  listItems = signal<ListItem[]>([
    {
      label: 'Edit',
      icon: 'edit',
      callbackFunction: () => {
        this.onEdit.emit();
        this.isOpen.set(false);
      },
    },
    {
      label: 'Delete',
      icon: 'delete',
      callbackFunction: () => {
        this.onDelete.emit();
        this.isOpen.set(false);
      },
    },
  ]);
}
