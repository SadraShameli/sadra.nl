import {
    type LadderGridConfig,
    ladderGridSize,
    MAX_LADDER_GRID_SIZE,
    MAX_LADDER_SLOTS,
} from '~/lib/prop-calculator';

import { type LadderLabForm } from './ladderResultSlot';
import { checkNumber, type NumberRule, numberRuleText } from './numberRule';
import { type ToolPagesText } from './ToolPagesText';
import { type ToolsText } from './ToolsText';

export enum LadderField {
    Highest = 'max',
    Lowest = 'lo',
    Simulations = 'sims',
    Slots = 'slots',
    Step = 'step',
}

export type LadderFieldErrors = Readonly<Partial<Record<LadderField, string>>>;

export type LadderFieldTexts = Readonly<Record<LadderField, string>>;

const AMOUNT_RULE: NumberRule = {
    isWhole: true,
    max: Number.MAX_SAFE_INTEGER,
    min: 1,
};

const RULES: Readonly<Record<LadderField, NumberRule>> = {
    [LadderField.Highest]: AMOUNT_RULE,
    [LadderField.Lowest]: AMOUNT_RULE,
    [LadderField.Simulations]: { isWhole: true, max: 100_000, min: 1 },
    [LadderField.Slots]: { isWhole: true, max: MAX_LADDER_SLOTS, min: 1 },
    [LadderField.Step]: AMOUNT_RULE,
};

export function ladderFieldErrors(
    toolsText: ToolsText,
    pagesText: ToolPagesText,
    texts: LadderFieldTexts,
): LadderFieldErrors {
    const { format, t } = toolsText;
    const errors: Partial<Record<LadderField, string>> = {};
    for (const field of Object.values(LadderField)) {
        const rule = RULES[field];
        if (ladderFieldNumber(field, texts[field]) !== null) continue;
        errors[field] =
            rule === AMOUNT_RULE
                ? t('ladderLab.fieldError.amount')
                : numberRuleText(pagesText, rule);
    }
    const lowest = ladderFieldNumber(LadderField.Lowest, texts.lo);
    const highest = ladderFieldNumber(LadderField.Highest, texts.max);
    if (lowest !== null && highest !== null && highest < lowest) {
        errors[LadderField.Highest] = t('ladderLab.fieldError.belowLowest', {
            lowest: format.currency(lowest),
        });
        return errors;
    }
    const grid = ladderGridIn(texts);
    if (grid !== null && ladderGridSize(grid) > MAX_LADDER_GRID_SIZE) {
        errors[LadderField.Slots] = t('ladderLab.fieldError.tooMany', {
            max: format.count(MAX_LADDER_GRID_SIZE),
        });
    }
    return errors;
}

export function ladderFieldNumber(
    field: LadderField,
    text: string,
): null | number {
    return checkNumber(text, RULES[field]).value;
}

export function ladderFieldTexts({
    grid,
    sims,
}: Pick<LadderLabForm, 'grid' | 'sims'>): LadderFieldTexts {
    return {
        [LadderField.Highest]: String(grid.max),
        [LadderField.Lowest]: String(grid.lo),
        [LadderField.Simulations]: String(sims),
        [LadderField.Slots]: String(grid.slots),
        [LadderField.Step]: String(grid.step),
    };
}

export function withLadderFieldNumber(
    form: LadderLabForm,
    field: LadderField,
    value: number,
): LadderLabForm {
    return field === LadderField.Simulations
        ? { ...form, sims: value }
        : { ...form, grid: { ...form.grid, [field]: value } };
}

function ladderGridIn(texts: LadderFieldTexts): LadderGridConfig | null {
    const lo = ladderFieldNumber(LadderField.Lowest, texts.lo);
    const max = ladderFieldNumber(LadderField.Highest, texts.max);
    const slots = ladderFieldNumber(LadderField.Slots, texts.slots);
    const step = ladderFieldNumber(LadderField.Step, texts.step);
    return lo === null || max === null || slots === null || step === null
        ? null
        : { lo, max, slots, step };
}
