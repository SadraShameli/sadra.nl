'use client';

import { useRef } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    AppliedEvalLadderNotice,
    EvalLadderScope,
} from './AppliedEvalLadderNotice';
import { useCalculatorInputs } from './CalculatorProvider';
import { EditInputsDialog } from './EditInputsDialog';
import { inputsSummaryRows } from './inputsSummaryRows';

interface InputsSummaryProperties {
    evalLadderScope?: EvalLadderScope;
}

export function InputsSummary({
    evalLadderScope = EvalLadderScope.Applied,
}: InputsSummaryProperties) {
    const toolsText = useText('propTools');
    const accountsText = useText('propAccounts');
    const { state } = useCalculatorInputs();
    const summaryReference = useRef<HTMLDivElement>(null);
    return (
        <ToolPanel
            actions={<EditInputsDialog evalLadderScope={evalLadderScope} />}
            className={cn(
                'app-prop-calculator__inputs-summary outline-none',
                HEADER_SCROLL_MARGIN,
            )}
            ref={summaryReference}
            tabIndex={-1}
            title={toolsText.t('inputsSummary.title')}
        >
            <StatStrip
                items={inputsSummaryRows(toolsText, accountsText, state).map(
                    (row) => ({
                        id: row.field,
                        isKnown: true,
                        label: row.label,
                        value: row.value,
                    }),
                )}
                size={StatStripSize.Compact}
            />
            <AppliedEvalLadderNotice
                onCleared={() => summaryReference.current?.focus()}
                scope={evalLadderScope}
            />
        </ToolPanel>
    );
}
