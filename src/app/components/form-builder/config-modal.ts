import { FormConfiguration, InputConfiguration, SelectConfiguration } from 'cica-ui';

export const LabelInput: InputConfiguration = {
  type: 'input',
  label: 'Label',
  validators: [{ type: 'required', message: 'Label is reqired' }],
};

export const KeyInput: InputConfiguration = {
  type: 'input',
  label: 'Key',
  validators: [{ type: 'required', message: 'Key is reqired' }],
};

export const WidthSelect: SelectConfiguration = {
  type: 'select',
  label: 'Width',
  options: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
};

export const LabelPosition: SelectConfiguration = {
  type: 'select',
  label: 'Label Position',
  width: '6',
  bindValue: 'value',
  bindLabel: 'label',
  options: [
    { value: 'top', label: 'Top' },
    { value: 'left', label: 'Left' },
  ],
};

export const LabelAlignment: SelectConfiguration = {
  type: 'select',
  label: 'Label Aligment',
  width: '6',
  bindValue: 'value',
  bindLabel: 'label',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
  ],
};

export const ConfigModal: Record<string, FormConfiguration> = {
  text: {
    key: KeyInput,
    label: LabelInput,
    labelPosition: LabelPosition,
    labelAlignment: LabelAlignment,
    width: WidthSelect,
  },
};
