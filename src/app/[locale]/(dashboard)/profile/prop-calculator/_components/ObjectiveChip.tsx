'use client';

import { useId } from 'react';
import { z } from 'zod';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Field, FieldDescription } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { CENTS_PER_DOLLAR } from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import {
    objectiveApplicability,
    RankingSurface,
} from '~/lib/prop-calculator/advisor/actions';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    type AutomaticObjectiveBasis,
    type ObjectiveChoice,
    ObjectiveQueryFailure,
    useCalculatorActions,
    useCalculatorInputs,
    useObjectiveChoice,
} from './CalculatorProvider';
import { CalculatorActionType } from './calculatorReducer';
import { objectiveOptions } from './objectiveRanking';
import { type ToolsText } from './ToolsText';

const objectiveSchema = z.enum(SizingObjective);

const NOTE_ROOM_CLASS: Readonly<Record<GoalSurface, string>> = {
    [RankingSurface.Compare]: 'min-h-16 md:min-h-5',
    [RankingSurface.DocumentedRules]: 'min-h-22 md:min-h-11',
};

export type GoalSurface =
    RankingSurface.Compare | RankingSurface.DocumentedRules;

export interface ObjectiveNote {
    readonly isWarning: boolean;
    readonly text: string;
}

interface ObjectiveSelectProperties {
    readonly note: ObjectiveNote;
    readonly objective: SizingObjective;
    readonly onChange: (objective: SizingObjective) => void;
    readonly surface: GoalSurface;
}

export function CalculatorObjectiveChip({
    surface,
}: {
    readonly surface: GoalSurface;
}) {
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const { state } = useCalculatorInputs();
    const { dispatch } = useCalculatorActions();
    const choice = useObjectiveChoice();
    return (
        <ObjectiveSelect
            note={objectiveNote(
                toolsText,
                engineText,
                choice,
                state.objective,
                surface,
            )}
            objective={state.objective}
            onChange={(objective) =>
                dispatch({
                    objective,
                    type: CalculatorActionType.SetObjective,
                })
            }
            surface={surface}
        />
    );
}

export function objectiveNote(
    toolsText: ToolsText,
    engineText: EngineText,
    choice: ObjectiveChoice,
    objective: SizingObjective,
    surface: GoalSurface,
): ObjectiveNote {
    const { t } = toolsText;
    if (choice.queryFailure !== null) {
        return {
            isWarning: true,
            text: objectiveQueryFailureNote(toolsText, choice.queryFailure),
        };
    }
    const { effectiveObjective } = objectiveApplicability(objective, surface);
    const automatic =
        choice.automaticBasis === null
            ? null
            : automaticNote(toolsText, choice.automaticBasis);
    if (effectiveObjective !== objective) {
        const aim = t('objective.stillAims', {
            effective: engineText.t(
                `advisor.objective.label.${effectiveObjective}`,
            ),
            objective: engineText.t(`advisor.objective.label.${objective}`),
        });
        return {
            isWarning: false,
            text: automatic === null ? aim : `${automatic} ${aim}`,
        };
    }
    return {
        isWarning: false,
        text: automatic ?? t(`objective.hint.${surface}.${objective}`),
    };
}

export function ObjectiveNotes({
    choiceNotes,
}: {
    readonly choiceNotes: readonly string[];
}) {
    return choiceNotes.map((choiceNote) => (
        <StatusRow
            key={choiceNote}
            title={choiceNote}
            tone={StatusTone.Neutral}
        />
    ));
}

export function ObjectiveSelect({
    note,
    objective,
    onChange,
    surface,
}: ObjectiveSelectProperties) {
    const { t } = useText('propTools');
    const engineText = useText('propEngine');
    const selectId = useId();
    const noteId = useId();
    const options = objectiveOptions(engineText);
    return (
        <Field className="app-prop-calculator__objective-select">
            <LabelWithInfo
                htmlFor={selectId}
                info={engineText.t(`advisor.objective.text.${objective}`)}
                label={t('objective.select')}
            />
            <Select
                onValueChange={(value) => {
                    const chosen = objectiveSchema.safeParse(value);
                    if (chosen.success) onChange(chosen.data);
                }}
                value={objective}
            >
                <SelectTrigger
                    aria-describedby={noteId}
                    className="md:w-80"
                    id={selectId}
                >
                    <SelectValue>
                        {
                            options.find(
                                (option) => option.objective === objective,
                            )?.label
                        }
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem
                            key={option.objective}
                            value={option.objective}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <FieldDescription
                className={NOTE_ROOM_CLASS[surface]}
                id={noteId}
                role="status"
            >
                {note.isWarning ? (
                    <WarningNote>{note.text}</WarningNote>
                ) : (
                    note.text
                )}
            </FieldDescription>
        </Field>
    );
}

function automaticNote(
    { format, t }: ToolsText,
    { availableCents, switchCents }: AutomaticObjectiveBasis,
): string {
    return t('objective.automatic', {
        available: format.currency(availableCents / CENTS_PER_DOLLAR),
        threshold:
            switchCents === null
                ? t('objective.threshold')
                : t('objective.thresholdAmount', {
                      amount: format.currency(switchCents / CENTS_PER_DOLLAR),
                  }),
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
