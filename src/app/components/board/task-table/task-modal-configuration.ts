import { inject, Injector, runInInjectionContext } from '@angular/core';
import { TASK_PRIORITIES, TASK_STATUSES, TaskForm } from '@service/abstract.task.service';
import { TaskService } from '@service/task.service';
import { UserService } from '@service/user.service';
import {
  FormConfiguration,
  InputConfiguration,
  SelectConfiguration,
  SelectFilterParams,
} from 'cica-ui';
import { map } from 'rxjs';

export const title: InputConfiguration<TaskForm> = {
  type: 'input',
  label: 'title',
  validators: [
    { type: 'required', message: 'title is requreid' },
    { type: 'maxLength', value: 20, message: 'max 20' },
    { type: 'minLength', value: 2, message: '2 is min' },
  ],
};

export const description: InputConfiguration<TaskForm> = {
  type: 'input',
  inputType: 'textarea',
  label: 'Description',

  validators: [
    { type: 'required', message: 'description is requreid' },
    { type: 'maxLength', value: 50, message: 'max 50' },
    { type: 'minLength', value: 2, message: '2 is min' },
  ],
};

export const taskStatus: SelectConfiguration<TaskForm> = {
  label: 'Status',
  validators: [{ type: 'required', message: 'status is requreid' }],
  type: 'select',
  options: [...TASK_STATUSES],
  appendTo: 'form',
  multiple: false,
};

export const taskPriority: SelectConfiguration<TaskForm> = {
  label: 'Priority',
  validators: [{ type: 'required', message: 'priority is requreid' }],
  type: 'select',
  options: [...TASK_PRIORITIES],
  appendTo: 'form',
  multiple: false,
};

export const users: SelectConfiguration<TaskForm> = {
  label: 'Assignee',
  validators: [{ type: 'required', message: 'Assignee are requreid' }],
  type: 'select',
  options: [],
  searchOnServerSide: true,
  appendTo: 'form',
  multiple: true,
  bindLabel: 'fullName',
  dataFunction: (injector: Injector, selectFilterParams: SelectFilterParams) =>
    runInInjectionContext(injector, () => {
      return inject(UserService)
        .getUsers(
          JSON.stringify({
            fullName: { filterType: 'text', type: 'contains', filter: selectFilterParams.keyword },
          }),
        )
        .pipe(map((a) => a.content));
    }),
};

export const taskRelated: SelectConfiguration<TaskForm> = {
  label: 'Task',
  validators: [{ type: 'required', message: 'priority is requreid' }],
  type: 'select',
  options: [],
  searchOnServerSide: true,
  appendTo: 'form',
  multiple: true,
  bindLabel: 'title',
  bindValue: 'id',
  dataFunction: (injector: Injector, selectFilterParams: SelectFilterParams) =>
    runInInjectionContext(injector, () => {
      return inject(TaskService)
        .getTableResponse(
          JSON.stringify({
            title: { filterType: 'text', type: 'contains', filter: selectFilterParams.keyword },
          }),
        )
        .pipe(map((a) => a.content));
    }),
};

export const TaskformConfig: FormConfiguration<TaskForm> = {
  title,
  description,
  taskPriority,
  taskStatus,
  users,
  taskRelated,
};
