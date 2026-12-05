import { Component, inject, Injector, ResourceLoaderParams, signal } from '@angular/core';

import { User, UserService } from '@service/user.service';
import { DynamicFormComponent, InputConfiguration } from 'cica-ui';
import { LoginForm, passwordErrorMessage } from './log.types';
import { LoginService } from '@service/login.service';
import { Router } from '@angular/router';
import { SecurityService } from '@service/security.service';
import { firstValueFrom } from 'rxjs';
import { JwtUtils } from '@service/jwt.service';

@Component({
  selector: 'app-login',
  imports: [DynamicFormComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  protected submitting = signal(false);
  private readonly userServive = inject(UserService);
  protected model = signal<Pick<User, 'email' | 'password'>>({
    email: '',
    password: '',
  });

  email: InputConfiguration<LoginForm> = {
    type: 'input',
    width: '12',
    placeholder: 'Enter email',
    prefix: '@',
    label: 'Email',
    validators: [
      { type: 'required', message: 'Email is required' },
      { type: 'email', message: 'Email pattern' },
      {
        type: 'async',
        callbackFunction: (params: ResourceLoaderParams<unknown>) => {
          return this.userServive.hasMail(params.params as string);
        },
        message: 'Email is not regitred',
      },
    ],
  };

  password: InputConfiguration<LoginForm> = {
    type: 'input',
    inputType: 'password',
    width: '12',
    placeholder: 'Enter password',
    label: 'Password',
    validators: [
      { type: 'required', message: 'Password is required' },
      {
        type: 'custom',
        callbackFunction: (path, valueOf) => {
          const message = passwordErrorMessage(valueOf(path.password));
          if (message) {
            return { message, kind: 'wrong-format' };
          }
          return undefined;
        },
      },
    ],
  };

  formConfig = {
    email: this.email,
    password: this.password,
  };

  async submitFunction(injector: Injector, formValue: LoginForm): Promise<any> {
    try {
      const response = await firstValueFrom(injector.get(LoginService).login(formValue));
      const router = injector.get(Router);
      const securityService = injector.get(SecurityService);
      JwtUtils.saveToken(response.token);
      securityService.user$.next(response);
      router.navigate(['/rest']);
      return undefined;
    } catch (error) {
      return { message: 'Invalid email or password', kind: 'invalid-credentials' };
    }
  }
}
