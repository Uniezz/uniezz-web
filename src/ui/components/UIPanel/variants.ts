import { cva } from 'class-variance-authority';

export const panelStyles = cva('rounded-2xl border border-border p-5', {
  variants: {
    surface: {
      glass: 'bg-card',
      tint: 'bg-white-5',
    },
  },
  defaultVariants: { surface: 'glass' },
});
