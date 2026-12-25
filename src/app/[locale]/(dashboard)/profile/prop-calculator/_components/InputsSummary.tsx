'use client';

import { useRef } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    AppliedEvalLadderNotice,
    EvalLadderScope,
} from './AppliedEvalLadderNotice';
import { useCalculatorInputs } from './CalculatorProvider';
import { EditInputsDialog } from './EditInputsDialog';
import { InputsSummaryField, inputsSummaryRows } from './inputsSummaryRows';

const NAMED_BY_VALUE: ReadonlySet<InputsSummaryField> = new Set([
    InputsSummaryField.Firm,
    InputsSummaryField.Plan,
]);

interface InputsSummaryProperties {
    evalLadderScope?: EvalLadderScope;
}

export function InputsSummary({
    evalLadderScope = EvalLadderScope.Applied,
}: InputsSummaryProperties) {
    const toolsText = useText('propTools');
    const accountsText = useText('propAccounts');
    const pagesText = useText('propToolPages');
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
            <ul className="m-0 list-none p-0 text-sm/6 text-balance text-ink tabular-nums">
                {inputsSummaryRows(
                    toolsText,
                    accountsText,
                    pagesText,
                    state,
                ).map((row) => (
                    <li className="mr-4 inline-block" key={row.field}>
                        {!NAMED_BY_VALUE.has(row.field) && (
                            <span className="text-ink-muted">{row.label} </span>
                        )}
                        {row.value}
                    </li>
                ))}
            </ul>
            <AppliedEvalLadderNotice
                onCleared={() => summaryReference.current?.focus()}
                scope={evalLadderScope}
            />
        </ToolPanel>
    );
}
