import { type RulebookFieldName } from './rulebookFormValues';

export enum RulebookTab {
    Alerts = 'alerts',
    Bankroll = 'bankroll',
    Basics = 'basics',
    Evals = 'evals',
    Live = 'live',
    Review = 'review',
}

export const RULEBOOK_TAB_ORDER: readonly RulebookTab[] = [
    RulebookTab.Basics,
    RulebookTab.Evals,
    RulebookTab.Live,
    RulebookTab.Bankroll,
    RulebookTab.Alerts,
    RulebookTab.Review,
];

const FIELDS_OF_TAB: Readonly<Record<RulebookTab, readonly string[]>> = {
    [RulebookTab.Alerts]: ['alerts.', 'plausibility.', 'samples.'],
    [RulebookTab.Bankroll]: [
        'bankroll.',
        'review.monthlyPayoutTargetCents',
        'review.targetMonthlyMultiple',
    ],
    [RulebookTab.Basics]: ['execution.', 'funded.', 'payout.', 'strategy.'],
    [RulebookTab.Evals]: ['eval.'],
    [RulebookTab.Live]: ['live.', 'liveTransfer.'],
    [RulebookTab.Review]: [
        'display.',
        'review.fundedStaleDays',
        'review.weekday',
    ],
};

export function rulebookTabOf(name: RulebookFieldName): RulebookTab {
    const tab = RULEBOOK_TAB_ORDER.find((candidate) =>
        FIELDS_OF_TAB[candidate].some((start) => name.startsWith(start)),
    );
    if (tab === undefined) throw new Error(`${name} is on no rulebook tab`);
    return tab;
}

export function sortedByTab(
    names: readonly RulebookFieldName[],
): readonly RulebookFieldName[] {
    return RULEBOOK_TAB_ORDER.flatMap((tab) =>
        names.filter((name) => rulebookTabOf(name) === tab),
    );
}
