'use client';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';

import {
    useCalculatorActions,
    useCalculatorInputs,
} from './CalculatorProvider';
import {
    describeAppliedEvalLadder,
    describeNonDefaultRungSizing,
} from './inputsSummaryRows';

export enum EvalLadderScope {
    Applied = 'applied',
    NotUsedHere = 'notUsedHere',
}

const LISTS_RUNG_SIZING: Readonly<Record<EvalLadderScope, boolean>> = {
    [EvalLadderScope.Applied]: true,
    [EvalLadderScope.NotUsedHere]: false,
};

interface AppliedEvalLadderNoticeProperties {
    onCleared?: () => void;
    scope?: EvalLadderScope;
}

export function AppliedEvalLadderNotice({
    onCleared,
    scope = EvalLadderScope.Applied,
}: AppliedEvalLadderNoticeProperties) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const { state } = useCalculatorInputs();
    const { setEvalDayPolicy } = useCalculatorActions();
    const appliedLadder = describeAppliedEvalLadder(toolsText, state);
    if (appliedLadder === null) return null;
    const listsRungSizing = LISTS_RUNG_SIZING[scope];
    const rungSizing = listsRungSizing
        ? describeNonDefaultRungSizing(toolsText, state.rungSizing)
        : null;
    return (
        <StatusRow
            actions={
                <Button
                    aria-label={t('appliedLadder.clearLabel')}
                    className="shrink-0"
                    onClick={() => {
                        onCleared?.();
                        setEvalDayPolicy(null);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t('appliedLadder.clear')}
                </Button>
            }
            className="app-prop-calculator__applied-eval-ladder"
            detail={
                rungSizing === null ? undefined : (
                    <>
                        {t('rungSizing.title')}:{' '}
                        <span className="font-medium text-foreground">
                            {rungSizing}
                        </span>
                    </>
                )
            }
            title={
                <>
                    <span className="font-normal text-muted-foreground">
                        {t(`appliedLadder.lead.${scope}`)}{' '}
                    </span>
                    {appliedLadder}
                </>
            }
            tone={StatusTone.Neutral}
        />
    );
}
