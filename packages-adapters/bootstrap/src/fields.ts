export { IBootstrapOptions } from './configuration';
export * from './forms';
export type { Size, Variant } from './types';
import { createConfiguration } from './configuration';

// The same DI key as BootstrapConfiguration, without the component catalog.
export const BootstrapOptions = createConfiguration({}, []);
