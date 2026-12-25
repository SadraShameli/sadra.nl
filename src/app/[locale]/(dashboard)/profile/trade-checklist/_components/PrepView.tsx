'use client';

import { CalendarOff, Undo2 } from 'lucide-react';
import { useRef, useState } from 'react';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';
import type { PrepChecks, TimeWindow } from '~/lib/trading/types';

import { useFreshPlanDay } from '~/app/[locale]/(dashboard)/profile/_components/overview/useFreshPlanDay';
import { useAskBeforeLosingChanges } from '~/components/NavigationBlocker';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useNow } from '~/components/useNow';
import { useText } from '~/lib/i18n/useText';
import { DEFAULT_WINDOWS } from '~/lib/trading/defaults';

import { PastPrep } from './prep/PastPrep';
import { PrepChecklist } from './prep/PrepChecklist';
import { PrepHistoryStrip } from './prep/PrepHistoryStrip';
import { scrollToStart } from './scrollToStart';
import { TradingHoursNow } from './TradingHoursNow';

interface PrepViewProperties {
    readonly activePlanId: null | string;
    readonly history: readonly DailyPreparationRow[];
    readonly today: string;
    readonly windows: readonly TimeWindow[];
}

const EMPTY_CHECKS: PrepChecks = {
    accountRiskReset: false,
    economicEventsChecked: false,
    htfBiasConfirmed: false,
    journalReviewed: false,
    keyLevelsMarked: false,
    mentalCheckIn: false,
    setupPlanWritten: false,
};

export function PendingPrep() {
    return (
        <PendingPage>
            <PrepView
                activePlanId={null}
                history={[]}
                today=""
                windows={DEFAULT_WINDOWS}
            />
        </PendingPage>
    );
}

export function PrepView({
    activePlanId,
    history,
    today,
    windows,
}: PrepViewProperties) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const [pastDate, setPastDate] = useState<null | string>(null);
    const [day, setDay] = useState(today);
    const [isUnsaved, setIsUnsaved] = useState(false);
    if (day !== today && !isUnsaved) setDay(today);
    const selectedDate = pastDate ?? day;
    useFreshPlanDay(useNow(), isPending ? undefined : today);
    const titleReference = useRef<HTMLHeadingElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const askBeforeLosing = useAskBeforeLosingChanges();
    const row = history.find(({ date }) => date === selectedDate) ?? null;
    const isToday = selectedDate === today;
    const isDayOver = pastDate === null && day !== today;

    const select = (date: string) => {
        if (date === selectedDate) return;
        askBeforeLosing(() => {
            setPastDate(date === today ? null : date);
            setDay(today);
            titleReference.current?.focus({ preventScroll: true });
            scrollToStart(panel.current);
        });
    };

    return (
        <div className="app-trade-checklist__prep-view flex flex-col gap-6">
            <ToolPanel
                actions={
                    isToday || isDayOver ? undefined : (
                        <Button
                            onClick={() => select(today)}
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            <Undo2 />
                            {t('prep.backToToday')}
                        </Button>
                    )
                }
                className="scroll-mt-20"
                description={
                    isToday || isDayOver ? (
                        <TradingHoursNow windows={windows} />
                    ) : (
                        t('prep.readOnly')
                    )
                }
                ref={panel}
                title={
                    isToday
                        ? t('prep.today')
                        : t('prep.prepFor', {
                              date: format.date(selectedDate),
                          })
                }
                titleReference={titleReference}
            >
                {row?.hasUnreadableChecks === true && (
                    <StatusRow
                        detail={t('prep.unreadableDetail')}
                        title={t('prep.unreadableTitle')}
                        tone={StatusTone.Warn}
                    />
                )}
                {isDayOver && (
                    <StatusRow
                        actions={
                            <Button
                                onClick={() => select(today)}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                {t('prep.startToday')}
                            </Button>
                        }
                        detail={t('prep.dayOverDetail')}
                        title={t('prep.dayOver')}
                        tone={StatusTone.Warn}
                    />
                )}
                {(isToday || isDayOver) && (
                    <PrepChecklist
                        date={selectedDate}
                        initialChecks={row?.checks ?? EMPTY_CHECKS}
                        initialNotes={row?.notes ?? ''}
                        isDayOver={isDayOver}
                        isSaved={row !== null}
                        key={`${selectedDate}-${row === null ? 'new' : 'saved'}`}
                        onUnsavedChange={setIsUnsaved}
                        planId={activePlanId}
                    />
                )}
                {!isToday && !isDayOver && row !== null && (
                    <PastPrep row={row} />
                )}
                {!isToday && !isDayOver && row === null && (
                    <EmptyState
                        icon={CalendarOff}
                        size={EmptyStateSize.Compact}
                        title={t('prep.noPrepOn', {
                            date: format.date(selectedDate),
                        })}
                    />
                )}
            </ToolPanel>

            {(isPending || history.length > 0) && (
                <ToolPanel
                    description={t('prep.historyHint')}
                    title={t('prep.last30Days')}
                >
                    <PrepHistoryStrip
                        history={history}
                        onSelect={select}
                        selectedDate={selectedDate}
                        today={today}
                    />
                </ToolPanel>
            )}
        </div>
    );
}
