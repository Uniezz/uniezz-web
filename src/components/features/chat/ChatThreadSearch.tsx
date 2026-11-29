import { ArrowDown, ArrowUp, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiRequestError, apiErrorCode } from '@/api';
import type { useThreadSearch } from '@/hooks/useThreadSearch';
import { UIButton, UISearch, UIQueryError } from '@/ui/components';

export function ChatThreadSearch({ search }: { search: ReturnType<typeof useThreadSearch> }) {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const words = input.trim().split(/\s+/);
  const valid = words.length <= 5 && words.every((w) => [...w].length >= 3);
  if (!search.open)
    return (
      <UIButton
        size="icon"
        bg="transparent"
        className="ml-auto"
        aria-label={t('chat.threadSearch')}
        onClick={search.toggle}
      >
        <Search size={18} />
      </UIButton>
    );
  return (
    <form
      className="flex min-w-0 flex-1 flex-wrap items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) search.selectQuery(input.trim());
      }}
    >
      <UISearch
        value={input}
        onChange={setInput}
        label={t('chat.threadSearch')}
        className="min-w-24 flex-1"
      />
      <UIButton
        type="submit"
        bg="transparent"
        size="icon"
        disabled={!valid}
        aria-label={t('chat.threadSearch')}
      >
        <Search size={16} />
      </UIButton>
      <span role="status" className="text-micro">
        {search.busy
          ? t('apiState.loading')
          : search.query &&
            `${search.count ? search.index + 1 : 0}/${search.count}${search.hasMore ? '+' : ''}`}
      </span>
      <UIButton
        size="icon"
        bg="transparent"
        disabled={search.busy || !(search.index + 1 < search.count || search.hasMore)}
        aria-label={t('chat.olderMatch')}
        onClick={() => void search.older()}
      >
        <ArrowUp size={16} />
      </UIButton>
      <UIButton
        size="icon"
        bg="transparent"
        disabled={search.busy || !search.index}
        aria-label={t('chat.newerMatch')}
        onClick={search.newer}
      >
        <ArrowDown size={16} />
      </UIButton>
      <UIButton
        size="icon"
        bg="transparent"
        aria-label={t('app.close')}
        onClick={() => {
          setInput('');
          search.toggle();
        }}
      >
        <X size={16} />
      </UIButton>
      {input && !valid && <p className="w-full text-micro">{t('chat.searchRules')}</p>}
      {search.error &&
        (apiErrorCode(search.error) === 'search_too_broad' ? (
          <p role="alert">{t('chat.searchBroad')}</p>
        ) : search.error instanceof ApiRequestError && search.error.status === 429 ? (
          <p role="alert">{t('chat.limitReached')}</p>
        ) : (
          <UIQueryError retry={() => void search.retry()} />
        ))}
    </form>
  );
}
