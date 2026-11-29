import {
  Component,
  computed,
  inject,
  injectAsync,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { firstValueFrom, tap } from 'rxjs';
import {
  AbstractTaskService,
  Task,
  TASK_STATUSES,
  TaskForm,
  TaskStatus,
} from '@service/abstract.task.service';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';

import {
  BecomeVisibleDirective,
  CollectionsComponent,
  ScrollTopComponent,
  ModalService,
  FormConfiguration,
} from 'cica-ui';
import { SearchInputComponent } from '@components/shared/search-input/search-input.component';

import { injectInfiniteQuery, injectMutation } from '@tanstack/angular-query-experimental';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { CrudButtonsComponent } from '@components/shared/crud-buttons/crud-buttons.component';
import { TaskformConfig } from './task-table/task-modal-configuration';
import { TaskCardComponent } from './task-card/task-card.component';

const limit = 5;

export const newTask: TaskForm = {
  title: '',
  description: '',
  taskStatus: 'TO DO',
  taskPriority: 'LOW',
  users: [],
};

@Component({
  selector: 'app-board',
  imports: [
    DragDropModule,
    BecomeVisibleDirective,
    SearchInputComponent,
    ScrollTopComponent,
    CollectionsComponent,
    CrudButtonsComponent,
    TaskCardComponent,
  ],
  templateUrl: './board.component.html',
  styleUrl: './board.component.scss',
})
export class BoardComponent {
  hasMoreTasks = true;
  menuIsOpen = signal<{ [key: number]: boolean }>({});
  restart = signal(false);
  requestId = signal<string>(crypto.randomUUID());
  currPage = 0;
  searchValue = signal<string | null>(null);
  showModal = signal<boolean>(false);

  TASK_STATUSES = [...TASK_STATUSES];
  formConfig: FormConfiguration<TaskForm> = TaskformConfig;
  becomeVisible = viewChild.required<BecomeVisibleDirective>(BecomeVisibleDirective);
  private readonly injector = inject(Injector);
  private readonly modalService = inject(ModalService);
  private readonly queryClient = inject(QueryClient);

  private readonly taskService = inject(AbstractTaskService);
  private readonly messageService = injectAsync(() =>
    import('@service/message.handler.service').then((a) => a.MessageHandlerService),
  );

  readonly tasksQuery = injectInfiniteQuery(() => ({
    queryKey: [
      'tasks',
      {
        search: this.searchValue(),
        requestId: this.requestId(),
        offset: this.currPage,
      },
    ],
    initialPageParam: this.currPage,

    queryFn: ({ pageParam }) => {
      return firstValueFrom(
        this.taskService.get(this.searchValue(), limit, pageParam * limit).pipe(
          tap((taskByStatus) => {
            if (taskByStatus.some((t) => t.tasks.length === limit)) {
              this.currPage++;
              this.hasMoreTasks = true;
            } else {
              this.hasMoreTasks = false;
            }
          }),
        ),
      );
    },

    getNextPageParam: () => {
      return this.hasMoreTasks ? this.currPage : undefined;
    },
  }));

  tasks = computed(() => {
    if (!this.tasksQuery.data()) {
      return [];
    }
    return this.tasksQuery.data()!.pages.reduce((acc, curr) => {
      if (acc.length !== 0) {
        return acc.map((taskByStatus, index) => ({
          status: taskByStatus.status,
          tasks: [...taskByStatus.tasks, ...curr[index]!.tasks],
        }));
      }
      return curr;
    }, []);
  });

  loadMore(): void {
    if (this.tasksQuery.hasNextPage() && !this.tasksQuery.isFetchingNextPage()) {
      this.tasksQuery.fetchNextPage();
    }
  }

  readonly deleteTaskMutation = injectMutation(() => ({
    mutationFn: ({ id, version }: Task) => firstValueFrom(this.taskService.delete(id, version)),
  }));

  readonly createTaskMutation = injectMutation(() => ({
    mutationFn: (task: Task) => firstValueFrom(this.taskService.post(task)),
  }));

  readonly editTaskMutation = injectMutation(() => ({
    mutationFn: ({ id, version, ...rest }: Task) =>
      firstValueFrom(this.taskService.put(id, version, rest)),
  }));

  async deleteTask(task: Task): Promise<void> {
    const component = this.modalService.openDeleteModal({
      modalOptions: {
        modalPosition: 'center',
        confirmLabel: 'Delete',
        headerText: 'Delete task?',
        showWarningIcon: true,
        content: 'Are you sure delete task?',
      },
    });
    component.instance.action.subscribe((modalAction) => {
      if (modalAction === 'OK') {
        this.deleteTaskMutation.mutate(task, {
          onSuccess: async () => {
            this.modalService.close(component);
            (await this.messageService()).successEvent.next({
              summary: 'Success',
              detail: `Task with id: ${task.id} is deleted`,
            });
          },
        });
        this.resetTaskFilters();
        this.modalService.close(component);
      }
    });
  }

  async editTask(task: Task): Promise<void> {
    const { componentRef, submitFormRef } = this.modalService.openEditModal({
      initValue: structuredClone(task),
      formConfig: this.formConfig,
      injector: this.injector,
      modalOptions: {
        modalPosition: 'right',
        confirmLabel: 'Edit',
        headerText: 'Edit task?',
        showWarningIcon: false,
      },
    });
    submitFormRef.instance.onSubmitForm.subscribe((formValue) => {
      this.editTaskMutation.mutate(
        { ...task, ...formValue },
        {
          onSuccess: async () => {
            this.modalService.close(componentRef);
            (await this.messageService()).successEvent.next({
              summary: 'Success',
              detail: `Task with id: ${task.id} is edited`,
            });
          },
        },
      );
      this.resetTaskFilters();
    });
  }

  async createTask(): Promise<void> {
    const { componentRef, submitFormRef } = this.modalService.openEditModal({
      initValue: newTask,
      formConfig: this.formConfig,
      injector: this.injector,
      modalOptions: {
        modalPosition: 'right',
        confirmLabel: 'Create',
        headerText: 'Create task?',
        showWarningIcon: false,
      },
    });
    submitFormRef.instance.onSubmitForm.subscribe((formValue) => {
      this.createTaskMutation.mutate(formValue as Task, {
        onSuccess: async () => {
          this.modalService.close(componentRef);
          (await this.messageService()).successEvent.next({
            summary: 'Success',
            detail: `Task created`,
          });
        },
      });
      this.resetTaskFilters();
    });
  }

  resetTaskFilters(searchValue = ''): void {
    this.changeSearchValue(searchValue);
    this.requestId.set(crypto.randomUUID());
    this.queryClient.invalidateQueries({
      queryKey: ['tasks'],
      exact: false,
    });
  }

  changeSearchValue(searchValue: string | null) {
    this.searchValue.set(searchValue);
    this.currPage = 0;
  }

  onDrop(event: CdkDragDrop<Task[]>, status: TaskStatus): void {
    const task = event.item.data;
    const taskStatus = status;
    const taskOrder = event.currentIndex;

    this.taskService
      .drag({
        taskId: task.id,
        taskStatus,
        taskOrder,
        taskVersion: task.version,
      })
      .subscribe({
        next: () => {
          this.showMessage('Task status changed');
          if (event.previousContainer === event.container) {
            moveItemInArray(task, event.previousIndex, event.currentIndex);
          } else {
            transferArrayItem(
              event.previousContainer.data,
              event.container.data,
              event.previousIndex,
              event.currentIndex,
            );
          }
          // this.cdr().then((a) => a.detectChanges());
        },
      });
  }

  private async showMessage(summary: string): Promise<void> {
    (await this.messageService()).successEvent.next({
      summary,
      detail: 'Task status changed successfully',
    });
  }
}
