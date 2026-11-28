import { Observable } from "rxjs";

export type ValidatorType =
  'min' | 'max' | 'required' | 'email' | 'pattern' | 'minLength' | 'maxLength' | 'async' | 'custom';
export type ValidatorConfig =
  | { type: 'required'; message?: string }
  | { type: 'email'; message?: string }
  | { type: 'minLength'; value: number; message?: string }
  | { type: 'min'; value: number; message?: string }
  | { type: 'max'; value: number; message?: string }
  | { type: 'maxLength'; value: number; message?: string }
  | { type: 'pattern'; value: RegExp; message?: string }
  | { type: 'custom'; callbackFunction: (value: unknown) => any }
  | {
      type: 'async';
      debounce?: number;
      message?: string;
      callbackFunction: (value: unknown) => Observable<any>;
    };
