import { CustomAttribute, CustomElement } from 'aurelia';

import * as components from './components';
import { createConfiguration, IBootstrapOptions } from './configuration';
import * as content from './content';
import * as forms from './forms';
import { BsIcon } from './icon';

// The barrels also export base classes. DI would register those as singletons.
const resources = [...Object.values(components), ...Object.values(forms), ...Object.values(content), BsIcon].filter(
  (resource) => CustomElement.isType(resource) || CustomAttribute.isType(resource)
);

export const BootstrapConfiguration = createConfiguration({}, resources);

export * from './components';
export * from './components/modal/dialog-impl';
export * from './components/offcanvas/dialog-impl';
export * from './content';
export * from './forms';
export * from './types';
export { BsIcon, IBootstrapOptions };
