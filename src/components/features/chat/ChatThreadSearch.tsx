import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiRequestError, apiErrorCode } from '@/api';
import type { useThreadSearch } from '@/hooks/useThreadSearch';
import { UIButton, UISearch, UIQueryError } from '@/ui/components';
import { isThreadSearchValid } from '@/utils';

/**
 * The open search bar, under the chat header; the header's search button opens it. On a phone the
 * text is typed in the app's search overlay, so the bar keeps only the matches' count and arrows.
 */
export function ChatThreadSearch({
  search,
  withField = true,
  onClose,
}: {
  search: ReturnType<typeof useThreadSearch>;
  withField?: boolean;
  /** after the bar closes, e.g. to give the focus back to the button that opened it */
  onClose?: () => void;
}) {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const valid = isThreadSearchValid(input);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) search.selectQuery(input.trim());
  };
  const handleClose = () => {
    setInput('');
    search.toggle();
    onClose?.();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') handleClose();
  };
  // Enter searches: the form has one field, so it submits without a button
  return (
    <form
      className="flex min-w-0 shrink-0 flex-col gap-1"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
    >
      <div className="flex min-w-0 items-center gap-1">
        {withField ? (
          <UISearch
            value={input}
            onChange={setInput}
            label={t('chat.threadSearch')}
            hideClearButton
            autoFocus
            className="min-w-0 flex-1"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate px-1 text-detail font-semibold">
            {search.query}
          </span>
        )}
        <span
          role="status"
          className="shrink-0 px-1 text-detail text-secondary tabular-nums empty:hidden"
        >
          {!search.busy &&
            search.query &&
            `${search.count ? search.index + 1 : 0}/${search.count}${search.hasMore ? '+' : ''}`}
        </span>
        <UIButton
          size="icon"
          bg="transparent"
          disabled={search.busy || !search.count}
          aria-label={t('chat.olderMatch')}
          onClick={() => void search.older()}
        >
          <ArrowUp size={16} />
        </UIButton>
        <UIButton
          size="icon"
          bg="transparent"
          disabled={search.busy || !search.count}
          aria-label={t('chat.newerMatch')}
          onClick={search.newer}
        >
          <ArrowDown size={16} />
        </UIButton>
        <UIButton size="icon" bg="transparent" aria-label={t('app.close')} onClick={handleClose}>
          <X size={16} />
        </UIButton>
      </div>
      {input && !valid && <p className="px-3 text-micro text-secondary">{t('chat.searchRules')}</p>}
      {search.error &&
        (apiErrorCode(search.error) === 'search_too_broad' ? (
          <p role="alert" className="px-3 text-micro text-secondary">
            {t('chat.searchBroad')}
          </p>
        ) : search.error instanceof ApiRequestError && search.error.status === 429 ? (
          <p role="alert" className="px-3 text-micro text-secondary">
            {t('chat.limitReached')}
          </p>
        ) : (
          <UIQueryError retry={() => void search.retry()} />
        ))}
    </form>
  );
}
