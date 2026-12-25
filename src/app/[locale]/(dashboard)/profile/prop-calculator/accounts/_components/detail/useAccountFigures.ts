'use client';

import { useMemo } from 'react';

import { type AccountValueColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { type LastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import { useLastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/useLastFigures';
import { accountFromStateViewOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/accountFromStateModel';
import { useText } from '~/lib/i18n/useText';
import { type AccountStage } from '~/lib/prop-accounts';

import {
    type AccountFigures,
    accountFiguresSchema,
    finishedFiguresOf,
    isOutlookPending,
    type OutlookViews,
    shownOutlookOf,
} from './accountFigures';
import {
    chainPositionViewOf,
    type FromStateDetail,
    FromStateDetailKind,
    retireViewOf,
} from './fromStateDetail';

export interface ShownAccountFigures {
    readonly isRunning: boolean;
    readonly last: LastFigures<AccountFigures> | null;
    readonly outlook: null | OutlookViews;
}

export function useAccountFigures({
    accountId,
    columns,
    detail,
    stage,
    userId,
}: {
    readonly accountId: string;
    readonly columns: AccountValueColumns | undefined;
    readonly detail: FromStateDetail;
    readonly stage: AccountStage | undefined;
    readonly userId: string;
}): ShownAccountFigures {
    const text = useText('propAccountDetail');
    const toolText = useText('propToolPages');
    const overviewText = useText('propOverview');
    const engineText = useText('propEngine');
    const views = useMemo<null | OutlookViews>(
        () =>
            detail.kind === FromStateDetailKind.Ready
                ? {
                      account: accountFromStateViewOf(
                          overviewText,
                          engineText,
                          detail.engine,
                          detail.requests.account,
                      ),
                      chain: chainPositionViewOf(
                          toolText,
                          engineText,
                          detail.engine,
                          detail.requests,
                      ),
                      retire: retireViewOf(
                          text,
                          engineText,
                          detail.engine,
                          detail.requests.retire,
                      ),
                  }
                : null,
        [detail, engineText, overviewText, text, toolText],
    );
    const current = useMemo(
        () => finishedFiguresOf(columns, views),
        [columns, views],
    );
    const last = useLastFigures({
        current,
        key:
            views === null || stage === undefined
                ? null
                : [userId, accountId, stage, text.format.locale, 'value'].join(
                      ':',
                  ),
        schema: accountFiguresSchema,
    });
    return {
        isRunning: views !== null && isOutlookPending(views),
        last,
        outlook:
            views === null
                ? null
                : shownOutlookOf(views, last?.figures ?? null),
    };
}
