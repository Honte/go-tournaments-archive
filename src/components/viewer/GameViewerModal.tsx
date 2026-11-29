import { useEffect } from 'react';
import { FaXmark } from 'react-icons/fa6';
import type { EventContext } from '@/schema/event';
import type { Translations } from '@/i18n/consts';
import { getTranslator } from '@/i18n/translator';
import { GameActions } from '@/components/GameActions';
import { Loader } from '@/components/ui/Loader';
import { Overlay } from '@/components/ui/Overlay';
import GameViewerContent from '@/components/viewer/GameViewerContent';
import { useSgfData } from '@/hooks/useSgfData';

type GameViewerDialogProps = {
  event: EventContext;
  sgfPath: string;
  translations: Translations;
  onClose: () => void;
};

export function GameViewerModal({ event, sgfPath, translations, onClose }: GameViewerDialogProps) {
  const t = getTranslator(translations);
  const { data, isPending } = useSgfData(event, sgfPath);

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
          aria-label={data?.title}
          className={`
            flex h-[95dvh] w-[95vw] flex-col overflow-hidden md:w-[min(95vw,calc(95dvh-16.5rem))] md:min-w-md
            md:landscape:h-auto md:landscape:max-h-[95dvh] md:landscape:w-auto
            rounded-md bg-archive-page text-archive-text shadow-2xl
          `}
        >
          {isPending || !data ? (
            <div className="relative flex min-h-0 flex-1 items-center justify-center">
              <button
                type="button"
                onClick={onClose}
                className="absolute top-2 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-sm hover:bg-archive-control-hover"
                aria-label={t('navigation.close')}
                title={t('navigation.close')}
              >
                <FaXmark />
              </button>
              <Loader />
            </div>
          ) : (
            <GameViewerContent
              event={event}
              sgf={data}
              translations={translations}
              onClose={onClose}
              actions={data.props && <GameActions event={event} props={data.props} t={t} showOriginal={true} />}
            />
          )}
        </section>
      </div>
    </>
  );
}
