'use client';

import { Check, Minus } from 'lucide-react';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';

import { useText } from '~/lib/i18n/useText';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';

export function PastPrep({ row }: { readonly row: DailyPreparationRow }) {
    const { t } = useText('tradeChecklist');
    const done = new Set(PREP_CHECK_KEYS.filter((key) => row.checks[key]));
    return (
        <div className="app-trade-checklist__past-prep flex flex-col gap-4 text-sm">
            <p className="m-0 tabular-nums">
                {t('prep.done', {
                    done: done.size,
                    total: PREP_CHECK_KEYS.length,
                })}
            </p>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {PREP_CHECK_KEYS.map((key) => {
                    const isDone = done.has(key);
                    const Icon = isDone ? Check : Minus;
                    return (
                        <li className="flex items-start gap-2.5" key={key}>
                            <Icon
                                aria-label={t(
                                    isDone ? 'prep.isDone' : 'prep.isNotDone',
                                )}
                                className="mt-0.5 size-4 shrink-0 text-ink-muted"
                            />
                            {t(`prep.checks.${key}`)}
                        </li>
                    );
                })}
            </ul>
            {row.notes !== null && row.notes !== '' && (
                <div>
                    <p className="m-0 font-medium">{t('shared.notes')}</p>
                    <p className="m-0 mt-1 whitespace-pre-wrap text-ink-muted">
                        {row.notes}
                    </p>
                </div>
            )}
        </div>
    );
}
