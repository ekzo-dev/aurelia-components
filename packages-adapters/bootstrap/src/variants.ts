import type { Breakpoint } from './types';

export function responsiveClass(name: string, breakpoint?: Breakpoint | 'always'): string {
  if (!breakpoint) return '';
  if (breakpoint === 'always') return name;

  return (breakpoint === 'xxl' ? '2xl' : breakpoint) + ':' + name;
}

// Bindable variants predate the separate appearance and palette classes.
export function theme(variant: string): string {
  return 'theme-' + (variant === 'light' ? 'secondary' : variant === 'dark' ? 'inverse' : variant);
}

export function buttonClasses(variant: string): string[] {
  if (variant === 'light') return ['btn-subtle', theme(variant)];
  if (variant === 'link') return ['btn-link'];
  if (variant.startsWith('outline-')) return ['btn-outline', theme(variant.slice(8))];

  return ['btn-solid', theme(variant)];
}
