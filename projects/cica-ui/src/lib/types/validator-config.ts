import {
  PathKind,
  Schema,
  SchemaPath,
  SchemaPathRules,
  SchemaPathTree,
} from '@angular/forms/signals';
import { Observable } from 'rxjs';

export type ValidatorType =
  | 'min'
  | 'max'
  | 'required'
  | 'email'
  | 'pattern'
  | 'minLength'
  | 'maxLength'
  | 'async'
  | 'custom'
  | 'schema';
export type ValidatorConfig<FORM extends object = object> =
  | { type: 'required'; message?: string }
  | { type: 'email'; message?: string }
  | { type: 'minLength'; value: number; message?: string }
  | { type: 'min'; value: number; message?: string }
  | { type: 'max'; value: number; message?: string }
  | { type: 'maxLength'; value: number; message?: string }
  | { type: 'pattern'; value: RegExp; message?: string }
  | { type: 'schema'; callbackFunction(): Schema<any> }
  | {
      type: 'custom';
      callbackFunction: (
        path: SchemaPathTree<FORM, PathKind.Root>,
        valueOf: <PValue>(
          this: void,
          p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
        ) => PValue,
      ) => any;
    }
  | {
      type: 'async';
      debounce?: number;
      message?: string;
      callbackFunction: (
        path: SchemaPathTree<FORM, PathKind.Root>,
        valueOf: <PValue>(
          this: void,
          p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
        ) => PValue,
      ) => Observable<any>;
    };
