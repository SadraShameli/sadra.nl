'use client';

import { useMemo, useState } from 'react';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';
import type { PrepChecks } from '~/lib/trading/types';

import { useAskBeforeLosingChanges } from '~/components/NavigationBlocker';
import { PendingPage } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { PrepChecklist } from './prep/PrepChecklist';
import { PrepHistoryStrip } from './prep/PrepHistoryStrip';

interface PrepViewProperties {
    activePlanId: null | string;
    history: DailyPreparationRow[];
    today: string;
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
            <PrepView activePlanId={null} history={[]} today="" />
        </PendingPage>
    );
}

export function PrepView({ activePlanId, history, today }: PrepViewProperties) {
    const { format, t } = useText('tradeChecklist');
    const todayRow = useMemo(
        () => history.find((h) => h.date === today) ?? null,
        [history, today],
    );
    const [selectedDate, setSelectedDate] = useState<string>(today);

    const askBeforeLosing = useAskBeforeLosingChanges();

    const selectedRow = useMemo(
        () => history.find((h) => h.date === selectedDate) ?? null,
        [history, selectedDate],
    );

    const isToday = selectedDate === today;
    const initialChecks = selectedRow?.checks ?? EMPTY_CHECKS;
    const initialNotes = selectedRow?.notes ?? '';

    return (
        <div
            className={cn(
                'app-trade-checklist__prep-view',
                'flex flex-col gap-6',
            )}
        >
            <ToolPanel
                title={
                    isToday
                        ? t('prep.today')
                        : t('prep.prepFor', {
                              date: format.date(selectedDate),
                          })
                }
            >
                {selectedRow?.hasUnreadableChecks === true && (
                    <StatusRow
                        detail={t('prep.unreadableDetail')}
                        title={t('prep.unreadableTitle')}
                        tone={StatusTone.Warn}
                    />
                )}
                <PrepChecklist
                    date={selectedDate}
                    existing={selectedRow}
                    initialChecks={initialChecks}
                    initialNotes={initialNotes}
                    isToday={isToday}
                    key={selectedDate}
                    planId={activePlanId}
                />
            </ToolPanel>

            <ToolPanel title={t('prep.last30Days')}>
                <PrepHistoryStrip
                    history={history}
                    onSelect={(date) => {
                        if (date === selectedDate) return;
                        askBeforeLosing(() => setSelectedDate(date));
                    }}
                    selectedDate={selectedDate}
                    today={today}
                    todayRow={todayRow}
                />
            </ToolPanel>
        </div>
    );
}
