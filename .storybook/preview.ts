export { render, renderToCanvas } from '@aurelia/storybook';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
/* Vite supplies a default constructor for each worker import. */
/* eslint-disable import/default */
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
/* eslint-enable import/default */

/**
 * Monaco editor workers configuration
 */
(self as any).MonacoEnvironment = {
  getWorker(_: string, label: string) {
    switch (label) {
      case 'json':
        return new jsonWorker();

      case 'css':

      case 'scss':

      case 'less':
        return new cssWorker();

      case 'html':

      case 'handlebars':

      case 'razor':
        return new htmlWorker();

      case 'typescript':

      case 'javascript':
        return new tsWorker();

      default:
        return new editorWorker();
    }
  },
};

/**
 * Aurelia container configuration
 */
export const parameters = {
  aurelia: {
    register: [BootstrapConfiguration],
  },
};
