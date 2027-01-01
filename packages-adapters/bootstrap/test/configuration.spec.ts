import { CustomAttribute, CustomElement, DI } from 'aurelia';

import * as catalog from '../src';
import { BaseField, BootstrapConfiguration, BsInput, IBootstrapOptions } from '../src';
import { BootstrapOptions } from '../src/fields';

// In the browser Vite resolves the sprite import to its public URL.
jest.mock('bootstrap-icons/bootstrap-icons.svg', () => '/icons.svg');

describe('Bootstrap registration', () => {
  it('registers every public component, not the field base class', () => {
    const container = DI.createContainer().register(BootstrapConfiguration);

    for (const resource of Object.values(catalog)) {
      if (CustomElement.isType(resource))
        expect(container.has(CustomElement.getDefinition(resource).key, false)).toBe(true);
      if (CustomAttribute.isType(resource))
        expect(container.has(CustomAttribute.getDefinition(resource).key, false)).toBe(true);
    }

    expect(container.has(BaseField, false)).toBe(false);
    expect(container.has(CustomElement.keyFrom('bs-input'), false)).toBe(true);
  });

  it('layers customizations without changing the defaults or installing a catalog in a narrow app', () => {
    const minimal = BootstrapConfiguration.customize({ registerComponents: false, floatingLabels: true });
    const first = DI.createContainer().register(minimal.customize({ iconsSpritePath: '/custom.svg' }));
    const second = DI.createContainer().register(BootstrapOptions, BsInput);
    const third = DI.createContainer().register(BootstrapConfiguration);

    expect(first.has(CustomElement.keyFrom('bs-input'), false)).toBe(false);
    expect(first.get(IBootstrapOptions)).toMatchObject({ floatingLabels: true, iconsSpritePath: '/custom.svg' });
    expect(second.has(CustomElement.keyFrom('bs-input'), false)).toBe(true);
    expect(second.has(CustomElement.keyFrom('bs-modal'), false)).toBe(false);
    expect(second.get(IBootstrapOptions).floatingLabels).toBe(false);
    expect(third.get(IBootstrapOptions).iconsSpritePath).toBeUndefined();
    expect(third.has(CustomElement.keyFrom('bs-modal'), false)).toBe(true);
  });
});
