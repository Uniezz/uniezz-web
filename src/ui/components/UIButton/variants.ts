import { cva } from 'class-variance-authority';

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-full border font-medium transition-[color,background-color,border-color,scale] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 motion-safe:enabled:active:scale-[0.97] max-lg:disabled:opacity-50 max-lg:aria-disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'min-h-10 px-4.5 py-2.5 text-label leading-[1.2]',
        md: 'min-h-12 px-5.5 py-3.5 text-body leading-[1.2]',
        lg: 'min-h-12 px-6 py-3 text-base',
        pill: 'min-h-9 gap-1.5 px-4 py-2 text-label leading-[1.2]',
        icon: 'size-9.5 p-2',
        // the mobile app's UIIconButton: a 40px rounded square
        square: 'size-10 shrink-0 rounded-xl p-0',
      },
      bg: {
        primary: 'border-white bg-white text-ink enabled:hover:bg-white/85',
        // beUI's secondary: a raised card surface whose edge brightens on hover
        secondary:
          'border-border bg-card text-white enabled:hover:border-border-strong enabled:hover:bg-white-10',
        ghost: 'border-border bg-transparent text-white enabled:hover:bg-white-5',
        danger: 'border-danger bg-danger text-white enabled:hover:bg-danger-hover',
        transparent:
          'border-transparent bg-transparent text-muted-foreground enabled:hover:bg-white-5 enabled:hover:text-white',
        // Icon-only actions: no surface, the icon lights up on hover.
        plain: 'border-transparent bg-transparent text-secondary enabled:hover:text-white',
        gradient: 'border-white bg-white text-ink enabled:hover:bg-white/85',
        // coins to earn, such as applying an invite code, as the app's coin button
        coin: 'border-amber bg-amber text-ink enabled:hover:bg-amber/85',
        // the mobile app's UIGlass: a frosted surface, dimmed while pressed
        glass: 'border-border bg-card text-white enabled:hover:bg-white-10',
      },
    },
    defaultVariants: {
      size: 'md',
      bg: 'primary',
    },
  },
);

export const iconColorClass = {
  white: 'text-white-primary',
  primary: 'text-ink',
  gray: 'text-secondary',
} as const;
