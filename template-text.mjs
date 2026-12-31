// A minifier can reorder Aurelia bindings. Use the same template text in dev,
// Storybook and the packaged modules, without transforming the page itself.
export const templateText = {
  name: 'aurelia-template-text',
  enforce: 'pre',
  resolveId(id, importer, options) {
    if (importer && !options.isEntry && !options.scan && id.endsWith('.html')) {
      return this.resolve(id + '?raw', importer);
    }
  },
};
