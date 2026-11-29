import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import type { EventContext } from '@/schema/event';
import { loadSgf } from '@/libs/sgf';
import { gameSgfUrl } from '@/libs/urls';

export function useSgfData(event: EventContext, sgfPath: string) {
  return useQuery({
    queryKey: ['sgf', event.id, sgfPath],
    queryFn: sgfPath
      ? async () => {
          const response = await fetch(gameSgfUrl(event, sgfPath));
          const content = await response.text();

          return loadSgf(content, sgfPath);
        }
      : skipToken,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    enabled: Boolean(sgfPath && typeof window !== 'undefined'),
  });
}
