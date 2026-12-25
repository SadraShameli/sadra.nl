import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { type Plan } from '~/lib/prop-calculator';

export enum PlanLossLimit {
    With = 'with',
    Without = 'without',
}

export interface PlanChoice {
    readonly lossLimit: null | PlanLossLimit;
    readonly name: string;
    readonly payoutKind: null | string;
    readonly plan: Plan;
}

type PlanNameParts = Omit<PlanChoice, 'plan'>;

const SIZE_PREFIX = /^\$[\d.,]+K\s·\s/u;
const PART_SEPARATOR = ' · ';
const UPGRADE_ARROW = ' → ';
const UPGRADE_WORDS = [' to ', ' naar '];
const NO_LOSS_LIMIT = /\s\(no DLL\)$/u;
const LOSS_LIMIT = /\s·\sDLL$|\s\(DLL(?: Add-On)?\)$|,\sDLL(?=\)$)/u;

export function planChoicesOf(plans: readonly Plan[]): readonly PlanChoice[] {
    const named = plans.map((plan) => ({ ...planNameParts(plan.label), plan }));
    return named.map((choice) => {
        if (choice.lossLimit !== null) return choice;
        const sibling = named.find(
            (other) =>
                other.lossLimit !== null &&
                other.name === choice.name &&
                other.payoutKind === choice.payoutKind,
        );
        return { ...choice, lossLimit: oppositeOf(sibling?.lossLimit ?? null) };
    });
}

export function planNameOf(label: string): string {
    return withoutSize(label);
}

export function writtenPlanNames(label: string): readonly string[] {
    const name = withoutSize(label);
    return [
        label,
        name,
        ...Object.values(Locale).flatMap((locale) => {
            const { planName } = localeFormat(locale);
            return [planName(label), planName(name)];
        }),
        ...(name.includes(UPGRADE_ARROW)
            ? UPGRADE_WORDS.map((word) => name.split(UPGRADE_ARROW).join(word))
            : []),
    ];
}

function oppositeOf(limit: null | PlanLossLimit): null | PlanLossLimit {
    switch (limit) {
        case null: {
            return null;
        }
        case PlanLossLimit.With: {
            return PlanLossLimit.Without;
        }
        case PlanLossLimit.Without: {
            return PlanLossLimit.With;
        }
    }
}

function planNameParts(label: string): PlanNameParts {
    const full = withoutSize(label);
    const isWithout = NO_LOSS_LIMIT.test(full);
    const isWith = !isWithout && LOSS_LIMIT.test(full);
    const [name = full, payoutKind = null] = full
        .replace(isWithout ? NO_LOSS_LIMIT : LOSS_LIMIT, '')
        .split(PART_SEPARATOR, 2);
    return {
        lossLimit: isWithout
            ? PlanLossLimit.Without
            : isWith
              ? PlanLossLimit.With
              : null,
        name,
        payoutKind,
    };
}

function withoutSize(label: string): string {
    return label.replace(SIZE_PREFIX, '');
}
