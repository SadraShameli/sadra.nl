'use client';

import { ClipboardList } from 'lucide-react';
import { useState } from 'react';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { MissingValue } from '~/components/MissingValue';
import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '~/components/ui/table';
import { useText } from '~/lib/i18n/useText';
import { type RulebookParameters } from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import {
    rulebookFromTradingPlan,
    type TradingPlanImportChange,
    tradingPlanImportRow,
    type TradingPlanSource,
    TradingPlanSourceKind,
} from './rulebookFromTradingPlan';

export function TradingPlanImportDialog({
    onApply,
    onUnreadable,
    parsed,
    tradingPlan,
}: {
    readonly onApply: (rulebook: RulebookParameters) => void;
    readonly onUnreadable: () => void;
    readonly parsed: null | RulebookParameters;
    readonly tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const { t: commonT } = useText('common');
    const [isOpen, setIsOpen] = useState(false);
    const imported =
        parsed === null || tradingPlan?.kind !== TradingPlanSourceKind.Ready
            ? null
            : rulebookFromTradingPlan(parsed, tradingPlan.risk);
    const isSame = imported?.hasChanges === false;
    const close = () => {
        setIsOpen(false);
    };
    return (
        <Dialog
            onOpenChange={(open) => {
                if (open && parsed === null) onUnreadable();
                else setIsOpen(open);
            }}
            open={isOpen}
        >
            <DialogTrigger asChild>
                <Button
                    disabled={tradingPlan === null}
                    type="button"
                    variant="outline"
                >
                    <ClipboardList />
                    {t('import.button')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{t('import.title')}</DialogTitle>
                    {tradingPlan?.kind === TradingPlanSourceKind.Ready && (
                        <DialogDescription>
                            {t(isSame ? 'import.same' : 'import.info', {
                                plan: tradingPlan.name,
                            })}
                        </DialogDescription>
                    )}
                    {tradingPlan?.kind === TradingPlanSourceKind.Missing && (
                        <DialogDescription>
                            {t('import.missing')}
                        </DialogDescription>
                    )}
                </DialogHeader>
                {tradingPlan?.kind === TradingPlanSourceKind.Unreadable && (
                    <QueryErrorNotice
                        message={t('import.unreadableDetail')}
                        title={t('import.unreadable', {
                            plan: tradingPlan.name,
                        })}
                    />
                )}
                {imported !== null && (
                    <ImportedSettings changes={imported.changes} />
                )}
                <DialogFooter>
                    <Button onClick={close} type="button" variant="outline">
                        {commonT(isSame ? 'actions.close' : 'actions.cancel')}
                    </Button>
                    {imported === null ? (
                        <Button asChild>
                            <BlockableLink href={routes.profile.tradingPlans}>
                                {t('import.openPlans')}
                            </BlockableLink>
                        </Button>
                    ) : isSame ? null : (
                        <Button
                            onClick={() => {
                                onApply(imported.rulebook);
                                close();
                            }}
                            type="button"
                        >
                            {t('import.apply')}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ImportedSettings({
    changes,
}: {
    readonly changes: readonly TradingPlanImportChange[];
}) {
    const text = useText('propAccountPages.rulebook');
    const { t, writeError } = text;
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t('import.column.setting')}</TableHead>
                    <TableHead className="text-right">
                        {t('import.column.now')}
                    </TableHead>
                    <TableHead className="text-right">
                        {t('import.column.after')}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {changes.map((change) => {
                    const { after, note, now, setting } = tradingPlanImportRow(
                        text,
                        change,
                    );
                    return (
                        <TableRow key={change.field}>
                            <TableCell className="align-top whitespace-normal">
                                {setting}
                                {note !== null && (
                                    <span className="block text-ink-muted">
                                        {writeError(note)}
                                    </span>
                                )}
                            </TableCell>
                            <ValueCell value={now} />
                            <ValueCell
                                isChanged={after !== now}
                                value={after}
                            />
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}

function ValueCell({
    isChanged = false,
    value,
}: {
    readonly isChanged?: boolean;
    readonly value: null | string;
}) {
    return (
        <TableCell
            className={cn(
                'text-right align-top tabular-nums',
                isChanged && 'font-semibold',
            )}
        >
            {value ?? <MissingValue />}
        </TableCell>
    );
}
