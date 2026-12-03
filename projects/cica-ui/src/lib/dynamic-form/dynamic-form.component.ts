import {
  Component,
  computed,
  effect,
  inject,
  Injector,
  input,
  OnInit,
  output,
  runInInjectionContext,
  signal,
} from '@angular/core';
import {
  apply,
  disabled,
  email,
  FieldTree,
  form,
  FormField,
  FormRoot,
  hidden,
  max,
  maxLength,
  min,
  minLength,
  PathKind,
  pattern,
  readonly,
  required,
  SchemaPath,
  SchemaPathRules,
  SchemaPathTree,
  submit,
  validate,
  validateAsync,
} from '@angular/forms/signals';
import { FormConfiguration } from '../types/form-config';
import { FormsModule } from '@angular/forms';
import { InputComponent } from '../input/input.component';
import { FormFieldWrapperComponent } from '../form-field-wrapper/form-field-wrapper.component';
import { KeyValuePipe, LowerCasePipe, TitleCasePipe } from '@angular/common';
import { DatepickerComponent } from '../datepicker/datepicker.component';
import { SelectComponent } from '../select/select.component';
import { AutocompleteComponent } from '../autocomplete/autocomplete.component';
import { TimePickerComponent } from '../time-picker/time-picker.component';
import { FirstFocusDirective } from '../directives/first-focus.directive';
import { rxResource, takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { RadioGroupComponent } from '../radio-group/radio-group.component';
import { CICA_FORM_CONFIG_TOKEN } from '../types/config/cica-form.config';
import { ComponentCretorDirective } from '../directives/component-creator.directive';
import { CICA_INPUT_CONFIG_TOKEN, DEFAULT_INPUT_CONFIG } from '../types/config/cica-input.config';
import { NumberInputComponent } from '../number-input/number-input.component';

@Component({
  imports: [
    FormField,
    FormRoot,
    FormsModule,
    InputComponent,
    FormFieldWrapperComponent,
    KeyValuePipe,
    DatepickerComponent,
    SelectComponent,
    AutocompleteComponent,
    TitleCasePipe,
    TimePickerComponent,
    LowerCasePipe,
    FirstFocusDirective,
    RadioGroupComponent,
    ComponentCretorDirective,
    NumberInputComponent,
  ],
  selector: 'cica-dynamic-form',
  styleUrl: './dynamic-form.component.scss',
  templateUrl: './dynamic-form.component.html',
})
export class DynamicFormComponent<FORM extends object, INIT extends FORM> implements OnInit {
  protected readonly originalOrder = () => 0;
  protected readonly customFormConfig = inject(CICA_FORM_CONFIG_TOKEN, { optional: true }) ?? {};
  protected readonly customInputConfig =
    inject(CICA_INPUT_CONFIG_TOKEN, { optional: true }) ?? DEFAULT_INPUT_CONFIG;
  formConfig = input.required<FormConfiguration<FORM>>();
  initValue = input.required<INIT | null | undefined>();
  closeNgSelectOnSelect = input<boolean>();
  submitFunction = input<
    undefined | ((injector: Injector, formValue: FORM, initValue?: INIT) => Promise<any>)
  >();
  onSubmitForm = output<FORM>();
  submittingStatusChange = output<boolean>();
  onFormValueChange = output<FORM>();
  private formModel = signal<FORM>({} as FORM);
  formTree?: FieldTree<FORM>;
  protected fieldNames = computed(() => Object.keys(this.formConfig()) as (keyof FORM)[]);
  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      const initialValue = this.initValue();
      if (initialValue) {
        this.formModel.set(initialValue);
      } else {
        this.formModel.set(
          Object.entries(this.formConfig()).reduce((acc, curr) => {
            return { ...acc, [curr[0]]: null };
          }, {}) as FORM,
        );
      }
    });

    effect(() => {
      this.onFormValueChange.emit(this.formModel());
    });
  }

  ngOnInit(): void {
    const config = this.formConfig();
    this.createForm(config);
  }

  private createForm(config: FormConfiguration<FORM>): void {
    runInInjectionContext(this.injector, () => {
      this.formTree = form<FORM>(
        this.formModel,
        (path) => {
          const fields = path as Record<keyof FORM, any>;
          for (const key of Object.keys(config) as (keyof FORM)[]) {
            const configuration = config[key];
            const field = fields[key];

            if (configuration.disabled) {
              if (this.isFunction(configuration.disabled)) {
                disabled(field, {
                  when: ({ valueOf }) => {
                    return (
                      configuration.disabled as (
                        valueOf: <PValue>(
                          this: void,
                          p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
                        ) => PValue,
                        path: SchemaPathTree<FORM, PathKind.Root>,
                      ) => boolean
                    )(valueOf, path as any);
                  },
                });
              } else {
                disabled(field, { when: () => configuration.hidden as boolean });
              }
            }
            if (configuration.readOnly) {
              if (this.isFunction(configuration.readOnly)) {
                disabled(field, {
                  when: ({ valueOf }) => {
                    return (
                      configuration.readOnly as (
                        valueOf: <PValue>(
                          this: void,
                          p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
                        ) => PValue,
                        path: SchemaPathTree<FORM, PathKind.Root>,
                      ) => boolean
                    )(valueOf, path as any);
                  },
                });
              } else {
                readonly(field, { when: () => configuration.hidden as boolean });
              }
            }
            if (configuration.hidden) {
              if (typeof configuration.hidden === 'function') {
                hidden(field, {
                  when: ({ valueOf }) => {
                    return (
                      configuration.hidden as (
                        valueOf: <PValue>(
                          this: void,
                          p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
                        ) => PValue,
                        path: SchemaPathTree<FORM, PathKind.Root>,
                      ) => boolean
                    )(valueOf, path as any);
                  },
                });
              } else {
                hidden(field, { when: () => configuration.hidden as boolean });
              }
            }
            for (const validator of configuration.validators ?? []) {
              switch (validator.type) {
                case 'required':
                  required(field, {
                    message: validator.message,
                  });
                  break;

                case 'email':
                  email(field, {
                    message: validator.message,
                  });
                  break;

                case 'minLength':
                  minLength(field, validator.value, {
                    message: validator.message,
                  });
                  break;

                case 'maxLength':
                  maxLength(field, validator.value, {
                    message: validator.message,
                  });
                  break;

                case 'pattern':
                  pattern(field, validator.value, {
                    message: validator.message,
                  });
                  break;
                case 'min':
                  min(field, validator.value, {
                    message: validator.message,
                  });
                  break;
                case 'max':
                  max(field, validator.value, {
                    message: validator.message,
                  });
                  break;
                case 'custom':
                  validate(field, ({ valueOf }) => validator.callbackFunction(path, valueOf));
                  break;
                case 'schema':
                  apply(field, validator.callbackFunction());
                  break;
                case 'async':
                  validateAsync(field, {
                    params: ({ value }) => value(),
                    debounce: field.debounce ?? this.customInputConfig.debounceTime,
                    factory: () => {
                      return rxResource({
                        stream: () => {
                          return of(true);
                        },
                      });
                    },
                    onSuccess: (isValid: any) => {
                      return isValid
                        ? undefined
                        : { message: field.meessage, kind: 'asyncValidator' };
                    },
                    onError: () => {
                      return undefined;
                    },
                  });
              }
            }
          }
        },
        {
          submission: {
            action: async () => {
              if (this.submitFunction()) {
                await this.submitFunction()!(
                  this.injector,
                  this.formModel(),
                  this.initValue() as INIT,
                );
              } else {
                this.onSubmitForm.emit(this.formModel());
                return Promise.resolve();
              }
            },
            onInvalid: () => {
              const tree = (this.formTree as FieldTree<FORM>)().fieldTree();
              if (tree) {
                tree.markAsTouched();
                tree.focusBoundControl();
              }
            },
            ignoreValidators: 'pending',
          },
        },
      );
      toObservable(this.formTree()!.submitting)
        .pipe(takeUntilDestroyed())
        .subscribe((submitting) => this.submittingStatusChange.emit(submitting));
    });
  }

  getField<K extends keyof FORM>(key: K) {
    return this.formTree![key as Extract<K, keyof FieldTree<FORM>>];
  }

  sumbitForm(): void {
    submit(this.formTree!);
  }

  private isFunction(
    obj:
      | boolean
      | ((
          valueOf: <PValue>(
            this: void,
            p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>,
          ) => PValue,
          path: SchemaPathTree<FORM, PathKind.Root>,
        ) => boolean),
  ): obj is (
    valueOf: <PValue>(this: void, p: SchemaPath<PValue, SchemaPathRules, PathKind.Root>) => PValue,
    path: SchemaPathTree<FORM, PathKind.Root>,
  ) => boolean {
    return typeof obj === 'function';
  }
}
