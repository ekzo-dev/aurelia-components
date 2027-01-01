import type Tooltip from 'bootstrap/js/dist/tooltip.js';

interface Opening {
  ready: Promise<void>;
  content?: Parameters<Tooltip['setContent']>[0];
  replace?: () => void;
}

const opening = Symbol('opening');

export function getOpening(tooltip?: Tooltip & { [opening]?: Opening }): Opening | undefined {
  return tooltip?.[opening];
}

// Bootstrap calls show() itself for hover, focus and click, and from
// setContent(). Observe the public promise on all four paths. Waiting for
// a DOM event instead would hang detach if another listener stopped it.
export function trackOpening<T extends typeof Tooltip>(Plugin: T): T;

export function trackOpening(Plugin: typeof Tooltip): typeof Tooltip {
  return class extends Plugin {
    [opening]?: Opening;

    override show(): Promise<void> {
      if (this[opening]) return this[opening].ready;

      // Expose the in-flight operation before synchronous show/inserted
      // listeners can unmount the trigger or change its content.
      let start!: (result: Promise<void>) => void;
      const ready = new Promise<void>((resolve) => {
        start = resolve;
      });

      const current: Opening = { ready };

      this[opening] = current;
      void ready.then(
        () => {
          this[opening] = undefined;
          if (current.replace) current.replace();
          else if (current.content) this.setContent(current.content);
        },
        () => {
          this[opening] = undefined;
        }
      );
      start(super.show());

      return ready;
    }
  };
}
