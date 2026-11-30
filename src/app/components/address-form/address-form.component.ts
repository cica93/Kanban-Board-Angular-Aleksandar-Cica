import { Component, input } from '@angular/core';
import { FieldTree, FormField, required, Schema, schema } from '@angular/forms/signals';
import { FirstFocusDirective, InputComponent, FormFieldWrapperComponent } from 'cica-ui';

export interface Address {
  id: number;
  street: string;
  city: string;
  zipCode: string;
}

@Component({
  selector: 'app-address-form',
  imports: [FirstFocusDirective, FormField, InputComponent, FormFieldWrapperComponent],
  templateUrl: './address-form.component.html',
})
export class AddressFormComponent {
  formFields = input.required<FieldTree<Omit<Address, 'id'>>>();
  header = input<string>('');
}

export function addressSchema(): Schema<Omit<Address, 'id'>> {
  return schema<Omit<Address, 'id'>>((path) => {
    required(path.street, { message: 'Street is required' });
    required(path.city, { message: 'City is required' });
    required(path.zipCode, { message: 'ZIP code is required' });
  });
}
