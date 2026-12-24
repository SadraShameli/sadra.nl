import { objectiveOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/objectiveRanking';
import { type SizingObjective } from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { pickOption } from './accounts/pickOption';
import { labelledSelect, optionTexts, selectedText } from './labelledControl';

const OBJECTIVE_SELECT_LABEL = 'Ranking objective';

export function chosenObjective(scope: ParentNode): SizingObjective {
    const text = selectedText(objectiveSelect(scope));
    const option = objectiveOptions(ENGINE_TEXT).find(
        (candidate) => candidate.label === text,
    );
    if (option === undefined) throw new Error(`no objective named ${text}`);
    return option.objective;
}

export function hasObjectiveSelect(scope: ParentNode): boolean {
    return [...scope.querySelectorAll('label')].some(
        (label) => label.textContent.trim() === OBJECTIVE_SELECT_LABEL,
    );
}

export async function objectiveOptionTexts(
    scope: ParentNode,
): Promise<string[]> {
    return optionTexts(objectiveSelect(scope));
}

export function objectiveSelect(scope: ParentNode): HTMLButtonElement {
    return labelledSelect(scope, OBJECTIVE_SELECT_LABEL);
}

export async function pickObjective(
    scope: ParentNode,
    objective: SizingObjective,
): Promise<void> {
    await pickOption(
        objectiveSelect(scope),
        ENGINE_TEXT.t(`advisor.objective.label.${objective}`),
    );
}
