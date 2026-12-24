'use client';

import { useId } from 'react';
import { z } from 'zod';

import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Field, FieldLabel } from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useText } from '~/lib/i18n/useText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { cn } from '~/lib/utilities';

import {
    type ObjectiveChoice,
    ObjectiveQueryFailure,
    useCalculatorActions,
    useCalculatorInputs,
    useObjectiveChoice,
} from './CalculatorProvider';
import { CalculatorActionType } from './calculatorReducer';
import { objectiveOptions, riskTableObjective } from './objectiveRanking';
import { type ToolsText } from './ToolsText';

const objectiveSchema = z.enum(SizingObjective);

interface ObjectiveChipProperties extends ObjectiveNotesProperties {
    className?: string;
    objective: SizingObjective;
    onChange: (objective: SizingObjective) => void;
}

interface ObjectiveNotesProperties {
    choiceNotes?: readonly string[];
    note?: null | string;
}

interface ObjectiveSelectProperties {
    objective: SizingObjective;
    onChange: (objective: SizingObjective) => void;
}

export function CalculatorObjectiveChip({ className }: { className?: string }) {
    const chip = useCalculatorObjectiveChip();
    return <ObjectiveChip className={className} {...chip} />;
}

export function ObjectiveChip({
    choiceNotes = [],
    className,
    note = null,
    objective,
    onChange,
}: ObjectiveChipProperties) {
    return (
        <div
            className={cn(
                'app-prop-calculator__objective-chip flex flex-col gap-2',
                className,
            )}
        >
            <ObjectiveSelect objective={objective} onChange={onChange} />
            <ObjectiveNotes choiceNotes={choiceNotes} note={note} />
        </div>
    );
}

export function objectiveChoiceNotes(
    toolsText: ToolsText,
    engineText: EngineText,
    choice: ObjectiveChoice,
    objective: SizingObjective,
    effective: SizingObjective = riskTableObjective(
        toolsText,
        engineText,
        objective,
    ).effective,
): readonly string[] {
    const { format, t } = toolsText;
    const notes: string[] = [];
    if (choice.automaticBasis !== null) {
        const { availableCents, switchCents } = choice.automaticBasis;
        const threshold =
            switchCents === null
                ? t('objective.threshold')
                : t('objective.thresholdAmount', {
                      amount: format.currency(switchCents / CENTS_PER_DOLLAR),
                  });
        notes.push(
            t('objective.automatic', {
                available: format.currency(availableCents / CENTS_PER_DOLLAR),
                scope: automaticScope(
                    toolsText,
                    engineText,
                    objective,
                    effective,
                ),
                threshold,
            }),
        );
    }
    if (choice.queryFailure !== null) {
        notes.push(objectiveQueryFailureNote(toolsText, choice.queryFailure));
    }
    return notes;
}

export function ObjectiveNotes({
    choiceNotes = [],
    note = null,
}: ObjectiveNotesProperties) {
    return (
        <>
            {note === null ? null : (
                <StatusRow title={note} tone={StatusTone.Warn} />
            )}
            {choiceNotes.map((choiceNote) => (
                <StatusRow
                    key={choiceNote}
                    title={choiceNote}
                    tone={StatusTone.Warn}
                />
            ))}
        </>
    );
}

export function ObjectiveSelect({
    objective,
    onChange,
}: ObjectiveSelectProperties) {
    const { t } = useText('propTools');
    const engineText = useText('propEngine');
    const selectId = useId();
    return (
        <Field
            className="app-prop-calculator__objective-select w-auto max-w-full min-w-0 gap-2"
            orientation="horizontal"
        >
            <FieldLabel htmlFor={selectId}>{t('objective.select')}</FieldLabel>
            <Select
                onValueChange={(value) => {
                    const chosen = objectiveSchema.safeParse(value);
                    if (chosen.success) onChange(chosen.data);
                }}
                value={objective}
            >
                <SelectTrigger className="w-auto min-w-0" id={selectId}>
                    <SelectValue>
                        {
                            objectiveOptions(engineText).find(
                                (option) => option.objective === objective,
                            )?.label
                        }
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {objectiveOptions(engineText).map((option) => (
                        <SelectItem
                            key={option.objective}
                            value={option.objective}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <InfoPopover title={t('objective.select')}>
                {engineText.t(`advisor.objective.text.${objective}`)}
            </InfoPopover>
        </Field>
    );
}

export function useCalculatorObjectiveChip(): ObjectiveSelectProperties &
    Required<ObjectiveNotesProperties> {
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const { state } = useCalculatorInputs();
    const { dispatch } = useCalculatorActions();
    const choice = useObjectiveChoice();
    const view = riskTableObjective(toolsText, engineText, state.objective);
    return {
        choiceNotes: objectiveChoiceNotes(
            toolsText,
            engineText,
            choice,
            state.objective,
        ),
        note: view.note,
        objective: state.objective,
        onChange: (objective) =>
            dispatch({
                objective,
                type: CalculatorActionType.SetObjective,
            }),
    };
}

function automaticScope(
    { t }: ToolsText,
    engineText: EngineText,
    objective: SizingObjective,
    effective: SizingObjective,
): string {
    return effective === objective
        ? t('objective.scopeRank', {
              objective: engineText.t(`advisor.objective.label.${objective}`),
          })
        : t('objective.scopePlan', {
              effective: engineText.t(`advisor.objective.label.${effective}`),
              objective: engineText.t(`advisor.objective.label.${objective}`),
          });
}

function objectiveQueryFailureNote(
    { t }: ToolsText,
    failure: ObjectiveQueryFailure,
): string {
    switch (failure) {
        case ObjectiveQueryFailure.BankrollSummary: {
            return t('objective.bankrollFailed');
        }
        case ObjectiveQueryFailure.Rulebook: {
            return t('objective.rulebookFailed');
        }
    }
}
