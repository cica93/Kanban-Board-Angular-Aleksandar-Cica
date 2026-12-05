import { Router, Routes } from '@angular/router';
import { inject } from '@angular/core';
import { map } from 'rxjs';
import { SecurityService } from '@service/security.service';
import { TaskService } from '@service/task.service';
import { TaskGraphQlService } from '@service/task.graphql.service';
import { AbstractTaskService } from '@service/abstract.task.service';
import { modalGuard } from './guards/sidebar.guard';

const loginGuard = () => {
  const security = inject(SecurityService);
  return inject(SecurityService).user$.pipe(
    map((user) => {
      if (!user) {
        security.logout();
      }
      return !!user;
    }),
  );
};

const logoutGuard = () => {
  const router = inject(Router);
  return inject(SecurityService).user$.pipe(
    map((user) => {
      if (user) {
        router.navigate(['/rest']);
      }
      return !user;
    }),
  );
};

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'rest',
    pathMatch: 'full',
  },
  {
    path: 'rest',
    title: 'Rest',
    canDeactivate: [modalGuard],
    loadComponent: () => import('@components/board/board.component').then((c) => c.BoardComponent),
    providers: [{ provide: AbstractTaskService, useExisting: TaskService }],
  },
  {
    path: 'users',
    title: 'Users',
    canDeactivate: [modalGuard],
    loadComponent: () => import('@components/users/users.component').then((m) => m.UsersComponent),
    canActivate: [loginGuard],
  },
  {
    path: 'form-builder',
    title: 'Form Builder',
    canDeactivate: [modalGuard],
    loadComponent: () =>
      import('@components/form-builder/form-builder.component').then((m) => m.FormBuilderComponent),
    canActivate: [loginGuard],
  },
  {
    path: 'table',
    title: 'Table',
    loadComponent: () =>
      import('@components/board/task-table/task-table.component').then((m) => m.TaskTableComponent),
    canActivate: [loginGuard],
  },

  {
    path: 'setup',
    title: 'Setup',
    loadComponent: () => import('@components/setup/setup.component').then((m) => m.SetupComponent),
    canActivate: [loginGuard],
  },

  {
    path: 'graphql',
    title: 'Graphql',
    canDeactivate: [modalGuard],
    loadComponent: () => import('@components/board/board.component').then((c) => c.BoardComponent),
    providers: [{ provide: AbstractTaskService, useExisting: TaskGraphQlService }],
    canActivate: [loginGuard],
  },
  {
    path: 'login',
    title: 'Login',
    loadComponent: () => import('@components/login/login.component').then((c) => c.LoginComponent),
    canActivate: [logoutGuard],
  },
];
