'use client';

import { useEffect, useState } from 'react';

import { Button } from '~/components/ui/button';
import { Progress } from '~/components/ui/progress';
import { useText } from '~/lib/i18n/useText';
import { ClockDuration } from '~/lib/lifting/format';

export interface Rest {
    readonly seconds: number;
    readonly startedAt: number;
}

const TICK_MS = 250;
const CLOSE_AFTER_MS = 5000;
const BUZZ_PATTERN = [180, 80, 180];

export function RestTimer({
    onClose,
    rest: { seconds, startedAt },
}: {
    readonly onClose: () => void;
    readonly rest: Rest;
}) {
    const { t } = useText('lifting');
    const [left, setLeft] = useState(seconds);

    useEffect(() => {
        const endsAt = startedAt + seconds * 1000;
        const tick = setInterval(
            () => setLeft(Math.ceil((endsAt - Date.now()) / 1000)),
            TICK_MS,
        );
        return () => clearInterval(tick);
    }, [seconds, startedAt]);

    const isOver = left <= 0;
    const remaining = Math.max(0, left);
    useEffect(() => {
        if (!isOver) return;
        if ('vibrate' in navigator) navigator.vibrate(BUZZ_PATTERN);
        const close = setTimeout(onClose, CLOSE_AFTER_MS);
        return () => clearTimeout(close);
    }, [isOver, onClose]);

    return (
        <section
            aria-label={t('log.rest')}
            className="fixed inset-x-4 bottom-4 z-20 flex items-center gap-4 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 shadow-float md:left-auto md:w-96 lg:right-6"
        >
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                        {isOver
                            ? t('log.restOver', {
                                  duration: ClockDuration.write(-left),
                              })
                            : t('log.restTarget', {
                                  duration: ClockDuration.write(seconds),
                              })}
                    </span>
                    <span
                        className="text-2xl/none font-semibold tabular-nums"
                        role="timer"
                    >
                        {ClockDuration.write(remaining)}
                    </span>
                </div>
                <Progress
                    aria-label={t('log.rest')}
                    value={(remaining / Math.max(1, seconds)) * 100}
                />
            </div>
            <Button onClick={onClose} type="button" variant="outline">
                {t(isOver ? 'log.closeRest' : 'log.skipRest')}
            </Button>
        </section>
    );
}
