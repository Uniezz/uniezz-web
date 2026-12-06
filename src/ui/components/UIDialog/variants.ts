import { cva } from 'class-variance-authority';

export const dialogOverlayStyles = cva(
  'fixed inset-0 z-50 bg-background/40 backdrop-blur-sm motion-safe:data-[state=closed]:animate-dialog-scrim-out motion-safe:data-[state=open]:animate-dialog-scrim-in',
);

export const dialogTitleStyles = cva('pr-10 text-section leading-8 font-semibold');

export const dialogDescriptionStyles = cva('mb-6 text-body text-secondary');

export const dialogCloseStyles = cva('absolute top-6 right-6 size-8 p-0');

// The center dialog unfolds from its middle, as beUI's center-morph-modal.
export const dialogStyles = cva('fixed z-50 border border-border p-6 text-white outline-none', {
  variants: {
    placement: {
      center:
        'top-1/2 left-1/2 max-h-[90svh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-card motion-safe:data-[state=closed]:animate-dialog-fold motion-safe:data-[state=open]:animate-dialog-unfold',
      right: 'inset-y-0 right-0 flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-card',
    },
  },
  defaultVariants: { placement: 'center' },
});
