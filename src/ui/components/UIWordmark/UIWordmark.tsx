import { useTranslation } from 'react-i18next';
import { cn } from '../../cn';

export type UIWordmarkProps = {
  /** Size and weight come from here or the surrounding text. */
  className?: string;
};

// the "u" of the app icon, cropped to the glyph so it sits in the word like a letter;
// nudged 0.03em down because its round bottom stops just above the baseline the flat "n" sits on
const U_PATH =
  'M296 271C282 271 273 280 273 300L270 550C270 680 370 778 512 778C654 778 754 680 754 550L751 300C751 280 742 271 728 271C721 271 715 274 709 279L626 343C608 357 601 372 601 395L599 545C599 600 560 640 512 640C464 640 425 600 425 545L423 395C423 372 416 357 398 343L315 279C309 274 303 271 296 271Z';

/** The logo as one word: the icon's "u" followed by "niezz", in the current text colour on a transparent background. */
export function UIWordmark({ className }: UIWordmarkProps) {
  const { t } = useTranslation();
  return (
    <span className={cn('flex items-baseline', className)}>
      <svg
        viewBox="270 271 484 507"
        className="mr-[0.04em] h-[0.84em] w-auto translate-y-[0.03em] fill-current"
        aria-hidden
      >
        <path d={U_PATH} />
      </svg>
      {t('common.appName').toLowerCase().slice(1)}
    </span>
  );
}
