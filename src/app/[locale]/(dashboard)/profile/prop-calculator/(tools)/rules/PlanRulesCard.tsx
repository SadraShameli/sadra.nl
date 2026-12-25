'use client';

import { useRef, useState } from 'react';

import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import { SegmentedSwitch } from '~/components/dashboard';
import { DetailList, DetailListLayout } from '~/components/DetailList';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import { IsInDataTable } from '~/components/ui/data-table-context';
import { DATA_TABLE_EDGE_CLASS } from '~/components/ui/data-table-layout';
import { Field, FieldLabel } from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableGroupHeader,
    TableHead,
    TableHeader,
    TableRow,
    TableRowHeader,
} from '~/components/ui/table';
import { useScrollStrip } from '~/components/useScrollStrip';
import { useText } from '~/lib/i18n/useText';
import { type FirmId } from '~/lib/prop-calculator';
import { cn } from '~/lib/utilities';

import {
    type PlanColumn,
    type PlanRulesTable,
    type RuleGroup,
    type RuleValue,
} from './planRulesTable';

export interface FirmRules {
    readonly checkedOn: string;
    readonly id: FirmId;
    readonly name: string;
    readonly openItems: readonly string[];
    readonly table: PlanRulesTable;
    readonly url: string;
}

interface ShownPlan extends PlanColumn {
    readonly index: number;
}

export function PlanRulesCard({ firm }: { readonly firm: FirmRules }) {
    const { checkedOn, id, openItems, table, url } = firm;
    const { format, t } = useText('propToolPages.rules');
    const [size, setSize] = useState(table.plans[0]?.size ?? '');
    const plans = table.plans
        .map((plan, index): ShownPlan => ({ ...plan, index }))
        .filter((plan) => plan.size === size);
    return (
        <ToolPanel
            description={
                <>
                    {t('checkedOn', { date: format.date(checkedOn) })}{' '}
                    <a
                        className="text-ink underline underline-offset-4"
                        href={url}
                        rel="noreferrer"
                        target="_blank"
                    >
                        {new URL(url).hostname.replace(/^www\./u, '')}
                    </a>
                </>
            }
            id={`rules-${id}`}
            title={t('title')}
        >
            {table.sizes.length > 1 && (
                <div className="flex flex-col items-start gap-2">
                    <span className="text-sm text-ink">{t('accountSize')}</span>
                    <SegmentedSwitch
                        label={t('accountSize')}
                        onValueChange={setSize}
                        options={table.sizes.map((option) => ({
                            label: option,
                            value: option,
                        }))}
                        value={size}
                    />
                </div>
            )}
            <PlanRulesList groups={table.groups} key={size} plans={plans} />
            <PlanRulesGrid groups={table.groups} plans={plans} />
            {openItems.length > 0 && (
                <Collapsible className="flex flex-col text-sm text-ink-muted">
                    <DisclosureTrigger>
                        {t('openItems', { count: openItems.length })}
                    </DisclosureTrigger>
                    <CollapsibleContent>
                        <ul className="flex list-disc flex-col gap-1 pl-4">
                            {openItems.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </CollapsibleContent>
                </Collapsible>
            )}
        </ToolPanel>
    );
}

function PlanName({ plan }: { readonly plan: PlanColumn }) {
    return (
        <span className="flex flex-col items-start gap-1">
            {plan.name}
            {plan.availability !== null && (
                <Badge variant="outline">{plan.availability}</Badge>
            )}
        </span>
    );
}

function PlanRulesGrid({
    groups,
    plans,
}: {
    readonly groups: readonly RuleGroup[];
    readonly plans: readonly ShownPlan[];
}) {
    const { t } = useText('propToolPages.rules');
    const scrollerReference = useRef<HTMLDivElement>(null);
    const edges = useScrollStrip(scrollerReference, {
        activeKey: undefined,
        activeSelector: '',
    });
    return (
        <div className="min-w-0 max-md:hidden" data-slot="data-table">
            <div
                className={cn(
                    'overflow-clip rounded-lg border border-line',
                    DATA_TABLE_EDGE_CLASS,
                )}
                data-more-right={edges.hasMoreRight ? true : undefined}
                data-slot="data-table-frame"
            >
                <Table
                    className="[&_tbody_:is(td,th)]:h-auto [&_tbody_:is(td,th)]:py-3 [&_tbody_:is(td,th)]:align-top"
                    containerProps={{ ref: scrollerReference }}
                    isFirstColumnFixed
                >
                    <TableHeader>
                        <TableRow>
                            <TableHead className="h-auto w-48 min-w-48 py-3 align-top">
                                {t('rule')}
                            </TableHead>
                            {plans.map((plan) => (
                                <TableHead
                                    className="h-auto min-w-44 py-3 align-top text-ink"
                                    key={plan.id}
                                    scope="col"
                                >
                                    <PlanName plan={plan} />
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    {groups.map((group) => (
                        <TableBody
                            className="border-b border-line last:border-0"
                            key={group.id}
                        >
                            <TableRow className="hover:bg-transparent">
                                <TableGroupHeader>
                                    {group.title}
                                </TableGroupHeader>
                                <TableCell colSpan={plans.length} />
                            </TableRow>
                            {group.rows.map((row) => (
                                <TableRow key={row.id}>
                                    <TableRowHeader className="text-ink-muted">
                                        {row.label}
                                    </TableRowHeader>
                                    {plans.map((plan) => (
                                        <TableCell
                                            className="text-pretty tabular-nums"
                                            key={plan.id}
                                        >
                                            <IsInDataTable value>
                                                <RuleText
                                                    value={
                                                        row.values[plan.index]
                                                    }
                                                />
                                            </IsInDataTable>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    ))}
                </Table>
            </div>
        </div>
    );
}

function PlanRulesList({
    groups,
    plans,
}: {
    readonly groups: readonly RuleGroup[];
    readonly plans: readonly ShownPlan[];
}) {
    const { t } = useText('propToolPages.rules');
    const [chosenId, setChosenId] = useState(plans[0]?.id);
    const shown = plans.find(({ id }) => id === chosenId);
    if (shown === undefined) return null;
    const selectId = `rules-plan-${shown.id}`;
    return (
        <div className="flex flex-col gap-6 md:hidden">
            <Field>
                <FieldLabel htmlFor={selectId}>{t('plan')}</FieldLabel>
                <Select onValueChange={setChosenId} value={shown.id}>
                    <SelectTrigger id={selectId}>
                        <SelectValue>{shown.name}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {plans.map((plan) => (
                            <SelectItem key={plan.id} value={plan.id}>
                                {plan.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {shown.availability !== null && (
                    <Badge variant="outline">{shown.availability}</Badge>
                )}
            </Field>
            {groups.map((group) => {
                const items = group.rows
                    .map((row) => ({ row, value: row.values[shown.index] }))
                    .filter(({ value }) => typeof value?.text === 'string')
                    .map(({ row, value }) => ({
                        id: row.id,
                        label: row.label,
                        value: <RuleText value={value} />,
                    }));
                return items.length === 0 ? null : (
                    <section
                        className="flex flex-col gap-3 border-t border-line pt-4"
                        key={group.id}
                    >
                        <PanelSubheading as="h3">{group.title}</PanelSubheading>
                        <DetailList
                            className="tabular-nums"
                            items={items}
                            layout={DetailListLayout.Stacked}
                        />
                    </section>
                );
            })}
        </div>
    );
}

function RuleText({ value }: { readonly value: RuleValue | undefined }) {
    const { t } = useText('propToolPages.rules');
    const text = value?.text ?? null;
    if (text === null) {
        return <MissingValue reason={t('noSuchRule')} />;
    }
    const note = value?.note ?? null;
    const shown = (
        <span className="inline-block first-letter:uppercase">{text}</span>
    );
    return note === null ? (
        shown
    ) : (
        <span>
            {shown}{' '}
            <InfoPopover className="align-[-0.15em]" title={t('contracts')}>
                {note}
            </InfoPopover>
        </span>
    );
}
