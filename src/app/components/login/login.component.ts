import { Component, Injector, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { JwtUtils } from '@service/jwt.service';
import { User } from '@service/user.service';
import { DynamicFormComponent, InputConfiguration, TimePickreConfiguration } from 'cica-ui';
import { LoginForm, passwordErrorMessage } from './log.types';
import { LoginService } from '@service/login.service';
import { Router } from '@angular/router';
import { SecurityService } from '@service/security.service';

@Component({
  selector: 'app-login',
  imports: [DynamicFormComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  protected model = signal<Pick<User, 'email' | 'password'> & { date: string }>({
    email: '',
    password: '',
    date: '',
  });

  email: InputConfiguration<LoginForm> = {
    type: 'input',
    width: '12',
    placeholder: 'Enter email',
    label: 'Email',
    validators: [
      { type: 'required', message: 'Email is required' },
      { type: 'email', message: 'Email pattern' },
    ],
  };

  date: TimePickreConfiguration<LoginComponent> = {
    type: 'time',
  };

  password: InputConfiguration<LoginForm> = {
    type: 'input',
    inputType: 'password',
    width: '12',
    placeholder: 'Enter password',
    label: 'Password',
    validators: [
      { type: 'required', message: 'Email is required' },
      {
        type: 'custom',
        callbackFunction: (value) => {
          const message = passwordErrorMessage(value as string);
          if (message) {
            return { message, kind: 'wrong-format' };
          }
          return undefined;
        },
      },
    ],
  };

  formConfig = {
    date: this.date,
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
