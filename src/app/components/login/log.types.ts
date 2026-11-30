import { Observable } from 'rxjs';

declare const __brand: unique symbol;
type Branded<T, BRAND> = T & { [__brand]: BRAND };
export type Email = Branded<string, 'Email'>;
export type Password = Branded<string, 'password'>;

export interface LoginForm {
  email: string;
  password: string;
}

export interface BaseMessage {
  id: number;
  email: string;
}

export type Data<T> = {
  data: T[];
  error?: never;
};

export type Error = {
  error: string;
  data?: never;
};

export type DataStatus<T = any> = { http: string } & (Data<T> | Error);

export function isError<T = any>(d: DataStatus<T>): d is { http: string } & Error {
  return 'error' in d;
}

export function some<T = any>(d: DataStatus<T>): void {
  if (isError(d)) {
    d.error;
  } else {
    d.data;
  }
}

export function assertValidEmail(email: string): asserts email is Email {
  if (!email.includes('@')) {
    throw new Error('not valid email');
  }
}

export function checkEmail(email: string): Email {
  assertValidEmail(email);
  return email as Email;
}

export type Measure = 'px' | 'rem' | 'vh' | 'vw' | '%';
export type PositiveCssSize<S extends string = 'string'> = S extends `-${string}`
  ? never
  : S extends `${number}${Measure}`
    ? S
    : never;

export function setElementWidth<T extends HTMLElement, S extends string>(
  element: T,
  cssSize: PositiveCssSize<S>,
): void {
  element.style.width = cssSize;
}

export type ObservableType<T> = T extends (...args: any) => Observable<infer R> ? R : never;

export function isPassword(password?: string | null): password is Password {
  return !passwordErrorMessage(password);
}

export function brand<T, B>(value: T): Branded<T, B> {
  return value as Branded<T, B>;
}

export const MIN_PASSWORD_LENGTH = 8;

export function passwordErrorMessage(password?: string | null): string | null {
  if (!password) {
    return 'Password is not provided';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[A-Z]/.test(password)) {
    ('Password must contain at least one uppercase letter');
  }
  if (!/[^a-zA-Z0-9]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `password have to have the least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return null;
}
