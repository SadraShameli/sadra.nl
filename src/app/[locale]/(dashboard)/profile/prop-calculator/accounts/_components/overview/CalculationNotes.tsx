import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import { useText } from '~/lib/i18n/useText';

export interface PlanFacts {
    readonly facts: readonly string[];
    readonly plan: string;
}

export function CalculationNotes({
    lines = [],
    plans = [],
}: {
    readonly lines?: readonly string[];
    readonly plans?: readonly PlanFacts[];
}) {
    const { t } = useText('propOverview');
    const known = plans.map(({ facts, plan }) => ({
        facts: facts.filter((fact) => fact !== t('shared.pending')),
        plan,
    }));
    const notes = [...new Set([...planFactLinesOf(known), ...lines])];
    return (
        <Collapsible className="flex flex-col gap-2">
            <DisclosureTrigger>{t('shared.howCalculated')}</DisclosureTrigger>
            <CollapsibleContent>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-xs text-pretty text-muted-foreground">
                    {notes.map((note) => (
                        <li key={note}>{note}</li>
                    ))}
                </ul>
            </CollapsibleContent>
        </Collapsible>
    );
}

export function planFactLinesOf(
    plans: readonly PlanFacts[],
): readonly string[] {
    const isShared = (fact: string) =>
        plans.every(({ facts }) => facts.includes(fact));
    const shared = (plans[0]?.facts ?? []).filter((fact) => isShared(fact));
    return [
        ...(shared.length === 0 ? [] : [sentencesOf(shared)]),
        ...plans.flatMap(({ facts, plan }) => {
            const own = facts.filter((fact) => !isShared(fact));
            return own.length === 0 ? [] : `${plan}: ${sentencesOf(own)}`;
        }),
    ];
}

function sentencesOf(facts: readonly string[]): string {
    return facts.map((fact) => sentenceOf(fact)).join(' ');
}
