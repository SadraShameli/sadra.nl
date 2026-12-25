'use client';

import { Copy } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    accountOptInOptions,
    accountPlanOptions,
    planTagLabel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPlanOptions';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';
import { useText } from '~/lib/i18n/useText';
import { compareText } from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { ALL_FIRMS } from '~/lib/prop-calculator';

enum PlanCodeColumn {
    Code = 'code',
    Firm = 'firm',
    Plan = 'plan',
}

interface PlanCodeRow {
    readonly code: string;
    readonly firm: string;
    readonly optIns: readonly string[];
    readonly plan: string;
    readonly tags: readonly string[];
}

export function PlanCodesDialog() {
    const { format, t } = useText('propAccountPages.import');
    const detailText = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const rows = useMemo(
        () => planCodeRows(detailText, accountsText),
        [accountsText, detailText],
    );
    const copy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success(t('plans.copied', { code }));
        } catch {
            toast.error(t('plans.copyFailed'));
        }
    };
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" type="button" variant="outline">
                    {t('plans.button')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{t('plans.title')}</DialogTitle>
                </DialogHeader>
                <DataTable
                    columns={[
                        {
                            accessorFn: (row) => row.firm,
                            header: t('plans.firm'),
                            id: PlanCodeColumn.Firm,
                        },
                        {
                            accessorFn: (row) =>
                                [row.plan, ...row.tags].join(' '),
                            cell: ({ row: { original: row } }) => (
                                <span className="flex flex-col gap-1">
                                    <span className="flex flex-wrap items-center gap-2">
                                        {row.plan}
                                        {row.tags.map((tag) => (
                                            <Badge key={tag}>{tag}</Badge>
                                        ))}
                                    </span>
                                    {row.optIns.length > 0 && (
                                        <span className="text-ink-muted">
                                            {t('plans.optIns', {
                                                options: format.conjunctionList(
                                                    row.optIns,
                                                ),
                                            })}
                                        </span>
                                    )}
                                </span>
                            ),
                            header: t('plans.plan'),
                            id: PlanCodeColumn.Plan,
                            meta: { isLongText: true, isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.code,
                            cell: ({ row: { original: row } }) => (
                                <span className="flex items-center justify-between gap-2">
                                    <span className="min-w-0 wrap-anywhere">
                                        {row.code}
                                    </span>
                                    <Button
                                        aria-label={t('plans.copy', {
                                            code: row.code,
                                        })}
                                        onClick={() => {
                                            void copy(row.code);
                                        }}
                                        size="icon-sm"
                                        type="button"
                                        variant="ghost"
                                    >
                                        <Copy />
                                    </Button>
                                </span>
                            ),
                            header: t('plans.code'),
                            id: PlanCodeColumn.Code,
                            meta: { isLongText: true },
                        },
                    ]}
                    data={[...rows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.code}
                />
            </DialogContent>
        </Dialog>
    );
}

function planCodeRows(
    detailText: AccountDetailText,
    accountsText: AccountsText,
): readonly PlanCodeRow[] {
    return ALL_FIRMS.toSorted((left, right) =>
        compareText(left.displayName, right.displayName),
    ).flatMap((firm) =>
        accountPlanOptions(firm).map((option) => {
            const plan = firm.findPlanBySerial(option.planSerial);
            return {
                code: option.planSerial,
                firm: firm.displayName,
                optIns:
                    plan === null
                        ? []
                        : accountOptInOptions(accountsText, plan).map(
                              ({ label }) => label,
                          ),
                plan: option.label,
                tags: option.tags.map((tag) => planTagLabel(detailText, tag)),
            };
        }),
    );
}
