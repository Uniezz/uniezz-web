import { cva } from 'class-variance-authority';

// a pill in the light blue of links, so it never reads as a button; the app's sm, md and lg
export const staffBadgeStyles = cva(
  'inline-flex shrink-0 items-center rounded-full bg-sky/15 font-semibold whitespace-nowrap text-sky',
  {
    variants: {
      size: {
        sm: 'gap-0.75 py-0.5 pr-1.5 pl-0.75 text-caption leading-none',
        md: 'gap-1 py-0.75 pr-1.75 pl-1 text-caption leading-none',
        lg: 'gap-1.25 py-1 pr-2.25 pl-1.25 text-detail leading-none',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export const staffBadgeLogoStyles = cva('shrink-0', {
  variants: {
    size: {
      sm: 'size-3 rounded-[3px]',
      md: 'size-3.5 rounded-[4px]',
      lg: 'size-4.5 rounded-[5px]',
    },
  },
  defaultVariants: { size: 'md' },
});
