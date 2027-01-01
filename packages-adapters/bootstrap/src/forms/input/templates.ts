import input from './input.html';

// Two static views keep the native input in the field's own binding scope.
// An if/else around it would defer its ref until after BaseField.bound().
function field(control: string): string {
  return `<template class="form-field \${type === 'range' ? 'form-range' : floatingLabel ? 'form-floating' : ''}">
    <label for.one-time="id" if.bind="label" class="\${floatingLabel && type !== 'range' ? '' : 'form-label'}">\${label}</label>
    ${control}
    <datalist if.bind="datalist" id.one-time="datalistId">
      <option repeat.for="val of datalist" value.bind="val"></option>
    </datalist>
    <div id.one-time="id + '-error'" class="invalid-feedback" if.bind="invalidFeedback">\${invalidFeedback}</div>
    <div class="valid-feedback" if.bind="validFeedback">\${validFeedback}</div>
  </template>`;
}

export const plain = field(input);
export const adorned = field(`
  <div class="form-adorn \${shellClasses}" mousedown.trigger="focusInput($event)">
    <au-slot name="start"></au-slot>
    ${input}
    <au-slot name="end"></au-slot>
  </div>`);
