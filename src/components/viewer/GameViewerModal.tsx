import { useEffect } from 'react';
import type { EventContext } from '@/schema/event';
import type { Translations } from '@/i18n/consts';
import { getTranslator } from '@/i18n/translator';
import type { SgfData } from '@/libs/sgf';
import { GameActions } from '@/components/GameActions';
import { Overlay } from '@/components/ui/Overlay';
import GameViewerContent from '@/components/viewer/GameViewerContent';
import { useSgfData } from '@/hooks/useSgfData';

type GameViewerDialogProps = {
  event: EventContext;
  sgfPath: string;
  title?: string;
  translations: Translations;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
};

export function GameViewerModal({
  event,
  sgfPath,
  title,
  translations,
  onClose,
  onPrevious,
  onNext,
}: GameViewerDialogProps) {
  const t = getTranslator(translations);
  const { data, isPlaceholderData } = useSgfData(event, sgfPath);
  // Until the next game loads, the previous game (or a placeholder) keeps the dialog size and renders as a skeleton.
  const loading = !data || isPlaceholderData;
  const sgf = data ?? PLACEHOLDER_SGF;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <>
      <Overlay visible={true} className="z-50 backdrop-blur-sm" />
      <div className="fixed inset-0 z-60 flex items-center justify-center" role="presentation">
        <section
          role="dialog"
          aria-modal="true"
          aria-label={title ?? data?.title}
          aria-busy={loading}
          className={`
            flex h-[95dvh] w-[95vw] flex-col overflow-hidden md:w-[min(95vw,calc(95dvh-16.5rem))] md:min-w-md
            md:landscape:h-auto md:landscape:max-h-[95dvh] md:landscape:w-auto
            rounded-md bg-archive-page text-archive-text shadow-2xl
          `}
        >
          <GameViewerContent
            key={loading ? 'loading' : sgfPath}
            event={event}
            sgf={sgf}
            title={title}
            loading={loading}
            translations={translations}
            onClose={onClose}
            onPrevious={onPrevious}
            onNext={onNext}
            actions={!loading && sgf.props && <GameActions event={event} props={sgf.props} t={t} showOriginal={true} />}
          />
        </section>
      </div>
    </>
  );
}

// Text lengths only shape the skeleton bars; the text itself is never visible.
const PLACEHOLDER_SGF: SgfData = {
  size: 19,
  title: 'Tournament name and year - Round - Game',
  black: { name: 'Player name' },
  white: { name: 'Player name' },
  moves: [],
};
