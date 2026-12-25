'use client';

import { createContext, type ReactNode, use } from 'react';

import { type LastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import { useIsPagePending } from '~/components/PendingPage';
import { Spinner } from '~/components/ui/spinner';
import { useText } from '~/lib/i18n/useText';

const SECONDS_PER_MINUTE = 60;

export interface FiguresRunState {
    readonly isRunning: boolean;
    readonly last: null | Pick<LastFigures<unknown>, 'savedAt' | 'seconds'>;
}

const FiguresRunContext = createContext<FiguresRunState>({
    isRunning: false,
    last: null,
});

export function FiguresRunProvider({
    children,
    state,
}: {
    readonly children: ReactNode;
    readonly state: FiguresRunState;
}) {
    return <FiguresRunContext value={state}>{children}</FiguresRunContext>;
}

export function FiguresState() {
    const isPending = useIsPagePending();
    const { isRunning, last } = use(FiguresRunContext);
    const { format, t } = useText('propOverview');
    const isBusy = isPending || isRunning;
    return (
        <span className="flex min-h-5 items-start gap-2" role="status">
            {isBusy && (
                <Spinner aria-hidden className="mt-0.5 size-4 shrink-0" />
            )}
            {isBusy && last !== null ? (
                <span>
                    {t('figures.again', {
                        date: format.dateTime(new Date(last.savedAt)),
                    })}{' '}
                    <span className="max-md:sr-only">
                        {t('figures.duration', {
                            minutes: Math.max(
                                1,
                                Math.ceil(last.seconds / SECONDS_PER_MINUTE),
                            ),
                        })}
                    </span>
                </span>
            ) : (
                <span>{t(isBusy ? 'figures.first' : 'figures.ready')}</span>
            )}
        </span>
    );
}
