import { EnvironmentProviders, makeEnvironmentProviders } from "@angular/core";
import { CICA_MODAL_CONFIG_TOKEN, DEFAULT_MODAL_CONFIG, ModalOptions } from './modal-options';
import {
  CICA_INPUT_CONFIG_TOKEN,
  CicaInputConfig,
  DEFAULT_INPUT_CONFIG,
} from './cica-input.config';

export function provideCicaModalConfig(config: Partial<ModalOptions> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: CICA_MODAL_CONFIG_TOKEN,
      useValue: {
        ...DEFAULT_MODAL_CONFIG,
        ...config,
      },
    },
  ]);
}

export function provideCicaInputConfig(
  config: Partial<CicaInputConfig> = {},
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: CICA_INPUT_CONFIG_TOKEN,
      useValue: {
        ...DEFAULT_INPUT_CONFIG,
        ...config,
      },
    },
  ]);
}
