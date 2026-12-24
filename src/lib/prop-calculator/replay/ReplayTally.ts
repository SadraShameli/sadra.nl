export enum SignalOutcome {
    BelowOneContract = 'below-one-contract',
    DayOver = 'day-over',
    NoRoom = 'no-room',
    Placed = 'placed',
    RoundedUp = 'rounded-up',
}

export interface SignalShares {
    readonly belowOneContract: number;
    readonly dayOver: number;
    readonly noRoom: number;
    readonly roundedUp: number;
    readonly taken: number;
}

type OutcomeCounts = Record<SignalOutcome, number>;

export class ReplayTally {
    private readonly byStrategy = new Map<string, OutcomeCounts>();

    private roundedUpAsked = 0;

    private roundedUpTaken = 0;

    get meanRoundedUpRisk(): null | { asked: number; taken: number } {
        const count = this.countOf(SignalOutcome.RoundedUp);
        return count === 0
            ? null
            : {
                  asked: this.roundedUpAsked / count,
                  taken: this.roundedUpTaken / count,
              };
    }

    get strategies(): readonly string[] {
        return this.byStrategy
            .keys()
            .toArray()
            .toSorted((a, b) => a.localeCompare(b));
    }

    count(strategy: string, outcome: SignalOutcome): void {
        let counts = this.byStrategy.get(strategy);
        if (counts === undefined) {
            counts = noSignals();
            this.byStrategy.set(strategy, counts);
        }
        counts[outcome] += 1;
    }

    countOf(outcome: SignalOutcome, strategy?: string): number {
        if (strategy !== undefined) {
            return this.byStrategy.get(strategy)?.[outcome] ?? 0;
        }
        let total = 0;
        for (const counts of this.byStrategy.values()) total += counts[outcome];
        return total;
    }

    recordRoundedUp(strategy: string, asked: number, taken: number): void {
        this.count(strategy, SignalOutcome.RoundedUp);
        this.roundedUpAsked += asked;
        this.roundedUpTaken += taken;
    }

    shares(strategy?: string): SignalShares {
        const count = (outcome: SignalOutcome): number =>
            this.countOf(outcome, strategy);
        const seen = Object.values(SignalOutcome).reduce(
            (total, outcome) => total + count(outcome),
            0,
        );
        const share = (part: number): number => (seen === 0 ? 0 : part / seen);
        return {
            belowOneContract: share(count(SignalOutcome.BelowOneContract)),
            dayOver: share(count(SignalOutcome.DayOver)),
            noRoom: share(count(SignalOutcome.NoRoom)),
            roundedUp: share(count(SignalOutcome.RoundedUp)),
            taken: share(
                count(SignalOutcome.Placed) + count(SignalOutcome.RoundedUp),
            ),
        };
    }
}

function noSignals(): OutcomeCounts {
    return {
        [SignalOutcome.BelowOneContract]: 0,
        [SignalOutcome.DayOver]: 0,
        [SignalOutcome.NoRoom]: 0,
        [SignalOutcome.Placed]: 0,
        [SignalOutcome.RoundedUp]: 0,
    };
}
