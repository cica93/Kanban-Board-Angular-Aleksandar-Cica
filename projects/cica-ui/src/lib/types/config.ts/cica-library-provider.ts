import { EnvironmentProviders, makeEnvironmentProviders } from "@angular/core";
import { CICA_LIBRARY_CONFIG, CicaLibraryConfig, DEFAULT_UI_CONFIG } from "./cica-library-config";

export function provideCicaLibrary(config: Partial<CicaLibraryConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: CICA_LIBRARY_CONFIG,
      useValue: {
        ...DEFAULT_UI_CONFIG,
        ...config,
      },
    },
  ]);
}
