import type { ISelectOption } from '@ekzo-dev/bootstrap/fields';

import { valueConverter } from 'aurelia';

export function matchesFilter(option: ISelectOption, query: string, emptyOption?: ISelectOption): boolean {
  return (
    (emptyOption === undefined || option.value !== emptyOption.value) &&
    (option.text ?? '').toLowerCase().includes(query)
  );
}

@valueConverter('filter')
export class Filter {
  toView(
    list: Map<string, ISelectOption[]> | ISelectOption[],
    search: string,
    emptyOption?: ISelectOption
  ): Map<string, ISelectOption[]> | ISelectOption[] {
    if (search === '' && emptyOption === undefined) return list;

    const query = search.toLowerCase();
    const cb = (option: ISelectOption) => matchesFilter(option, query, emptyOption);

    if (list instanceof Map) {
      const result = new Map<string, ISelectOption[]>();

      list.forEach((v, k) => {
        const matchedOptions = v.filter(cb);

        if (matchedOptions.length) {
          result.set(k, matchedOptions);
        }
      });

      return result;
    } else {
      return list.filter(cb);
    }
  }
}
