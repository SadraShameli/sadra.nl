import PlanStatsBadges from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanStatsBadges';
import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import { DetailList, type DetailListItem } from '~/components/DetailList';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    describePlanOptIn,
    offeredPlanOptIns,
    planOptInField,
} from '~/lib/prop-accounts';
import { type Plan, type PlanOptIns } from '~/lib/prop-calculator';
import { describePlanRules } from '~/lib/prop-calculator/describe';

export function LedgerOnlyPlanSummary({
    accountSize,
    firmName,
    planLabel,
}: {
    readonly accountSize: number;
    readonly firmName: string;
    readonly planLabel: string;
}) {
    const { format, t } = useText('propAccountDetail');
    const items: readonly DetailListItem[] = [
        {
            id: 'plan',
            label: t('state.ledgerOnlyPlan.plan'),
            value: t('state.planRules.name', {
                firm: firmName,
                plan: planLabel,
            }),
        },
        {
            id: 'account-size',
            label: t('state.ledgerOnlyPlan.accountSize'),
            value: format.currency(accountSize),
        },
        {
            id: 'tracking',
            label: t('state.ledgerOnlyPlan.tracking'),
            value: t('accounts.ledgerOnly'),
        },
    ];
    return (
        <div className="flex flex-col gap-4">
            <DetailList items={items} />
            <p className="text-sm text-muted-foreground">
                {t('state.ledgerOnlyPlan.note')}
            </p>
            <p className="text-sm text-muted-foreground">
                {t('form.ledgerOnly.statusNote')}
            </p>
        </div>
    );
}

export function PlanRulesSummary({
    firmName,
    optIns,
    plan,
    stage,
}: {
    readonly firmName: string;
    readonly optIns: PlanOptIns;
    readonly plan: Plan;
    readonly stage: AccountStage;
}) {
    const { format, t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    const takenOptIns = offeredPlanOptIns(plan).filter(
        (optIn) => optIns[planOptInField(optIn)],
    );
    const ruleItems: readonly DetailListItem[] = describePlanRules(
        engineText,
        plan,
    ).flatMap((line) =>
        line.map((segment): DetailListItem => ({
            id: segment.kind,
            label: engineText.t(`describe.segmentLabel.${segment.kind}`),
            value: segment.value,
        })),
    );
    const items: readonly DetailListItem[] = [
        {
            id: 'plan',
            label: t('state.ledgerOnlyPlan.plan'),
            value: t('state.planRules.name', {
                firm: firmName,
                plan: plan.label,
            }),
        },
        {
            id: 'account-size',
            label: t('state.ledgerOnlyPlan.accountSize'),
            value: format.currency(plan.accountSize),
        },
        ...ruleItems,
        {
            id: 'rule-options-taken',
            label: t('state.planRules.optionsTaken'),
            value:
                takenOptIns.length === 0
                    ? t('state.planRules.none')
                    : takenOptIns
                          .map((optIn) =>
                              describePlanOptIn(accountsText, optIn),
                          )
                          .join(', '),
        },
    ];
    return (
        <div className="flex flex-col gap-4">
            <PlanStatsBadges plan={plan} stage={stage} />
            <Collapsible className="flex flex-col">
                <DisclosureTrigger>
                    {t('state.planRules.all', { count: items.length })}
                </DisclosureTrigger>
                <CollapsibleContent>
                    {stage === AccountStage.Live && (
                        <p className="mt-3 text-sm text-muted-foreground">
                            {t('state.planRules.beforeLive')}
                        </p>
                    )}
                    <DetailList className="mt-3" items={items} />
                </CollapsibleContent>
            </Collapsible>
        </div>
    );
}
