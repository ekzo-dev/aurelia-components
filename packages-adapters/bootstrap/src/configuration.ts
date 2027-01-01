import { DI, IContainer, Registration } from 'aurelia';

export interface IBootstrapOptions {
  /**
   * Use form floating labels
   * https://getbootstrap.com/docs/6.0/forms/floating-labels/
   */
  floatingLabels: boolean;
  /**
   * Use native HTML validation messages as invalid feedback
   */
  htmlValidationMessages: boolean;
  /**
   * Auto register all available components. Disable if you need to manually register only subset of components
   */
  registerComponents: boolean;
  /**
   * Icons SVG sprite location. May be external or local, then bundler (Vite/Webpack) must be configured to include it
   */
  iconsSpritePath?: string;
}

const defaultOptions: IBootstrapOptions = {
  floatingLabels: false,
  htmlValidationMessages: true,
  registerComponents: true,
};

export const IBootstrapOptions: ReturnType<typeof DI.createInterface<IBootstrapOptions>> =
  DI.createInterface<IBootstrapOptions>('IBootstrapOptions');

export interface Configuration {
  register(container: IContainer): void;
  customize(options: Partial<IBootstrapOptions>): Configuration;
}

export function createConfiguration(options: Partial<IBootstrapOptions>, resources: readonly unknown[]): Configuration {
  return {
    register(container: IContainer): void {
      const settings = { ...defaultOptions, ...options };

      container.register(Registration.instance(IBootstrapOptions, settings));
      if (settings.registerComponents) container.register(...resources);
    },
    customize(overrides: Partial<IBootstrapOptions>) {
      return createConfiguration({ ...options, ...overrides }, resources);
    },
  };
}
