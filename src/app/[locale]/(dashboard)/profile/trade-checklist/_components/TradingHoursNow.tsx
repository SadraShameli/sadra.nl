'use client';

import type { TimeWindow } from '~/lib/trading/types';

import { useIsPagePending } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { useNow } from '~/components/useNow';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { planClock, windowAt } from '~/lib/trading/planWindows';

const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;
const HOURS_PER_DAY = 24;

export function TradingHoursNow({
    windows,
}: {
    readonly windows: readonly TimeWindow[];
}) {
    const text = useText('tradeChecklist');
    const isPagePending = useIsPagePending();
    const now = useNow();
    return (
        <span className="app-trade-checklist__hours-now block tabular-nums max-md:min-h-10">
            {now === null || isPagePending ? (
                <SkeletonText className="w-72 max-w-full" />
            ) : (
                hoursText(text, windows, now)
            )}
        </span>
    );
}

function zonedClock(
    { format }: Pick<TextContext<'tradeChecklist'>, 'format'>,
    moment: Date,
): string {
    const local = format.time(moment);
    const plan = planClock(moment);
    return local === plan ? `${plan} ET` : `${local} (${plan} ET)`;
}

function hoursText(
    text: TextContext<'tradeChecklist'>,
    windows: readonly TimeWindow[],
    now: Date,
): string {
    const { format, t } = text;
    const current = zonedClock(text, now);
    const found = windowAt(windows, now);
    if (found === null) return t('wizard.hours.closed', { now: current });
    if (found.isOpen)
        return t('wizard.hours.open', {
            end: zonedClock(text, found.end),
            now: current,
        });
    const start = zonedClock(text, found.start);
    const minutes = Math.ceil(
        (found.start.getTime() - now.getTime()) / MS_PER_MINUTE,
    );
    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    if (hours >= HOURS_PER_DAY)
        return t('wizard.hours.later', {
            now: current,
            start: `${format.weekdayDate(found.start)}, ${start}`,
        });
    return t('wizard.hours.next', {
        now: current,
        start,
        wait: t('wizard.hours.wait', {
            hours,
            minutes: minutes % MINUTES_PER_HOUR,
        }),
    });
}
