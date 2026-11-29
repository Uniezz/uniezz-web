import { useInfiniteQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { searchChatMessages } from '@/api';
import { chatKeys } from '@/utils';

export function useThreadSearch(id: string) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const revision = useRef(0);
  const results = useInfiniteQuery({
    queryKey: [...chatKeys.search(id), query],
    queryFn: ({ pageParam }) => searchChatMessages(id, query, pageParam),
    enabled: Boolean(id && query),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const matches = results.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const selectQuery = (value: string) => {
    revision.current++;
    if (query && query === value) void results.refetch();
    setQuery(value);
    setIndex(0);
  };
  const toggle = () => {
    selectQuery('');
    setOpen(!open);
  };
  const older = async () => {
    if (index + 1 < matches.length) setIndex(index + 1);
    else if (results.hasNextPage && !results.isFetching) {
      const previousRevision = revision.current;
      const page = await results.fetchNextPage();
      if (
        revision.current === previousRevision &&
        page.data?.pages.at(-1)?.items?.length &&
        !page.isError
      )
        setIndex(index + 1);
    }
  };
  return {
    open,
    query,
    index,
    count: matches.length,
    target: matches[index]?.id,
    hasMore: results.hasNextPage,
    busy: results.isFetching,
    error: results.error,
    retry: results.refetch,
    older,
    newer: () => setIndex(Math.max(0, index - 1)),
    /** A sent message is in the newest pages, so the thread goes back to them; Older picks the first match again. */
    leaveMatch: () => setIndex(-1),
    selectQuery,
    toggle,
  };
}
