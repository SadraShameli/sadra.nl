'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { LoadNotice } from '~/components/LoadedContent';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel, FieldRow } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import { RuleViolationKind } from '~/lib/prop-accounts';
import { NextTradeRiskVerdict } from '~/lib/prop-calculator/advisor';
import { useTRPC } from '~/trpc/react';

import {
    hasViolationForDecision,
    type RecordedRiskCheck,
    type RiskCheckInputs,
    type RiskCheckView,
} from './riskCheckModel';

const VIOLATION_KIND = RuleViolationKind.ForcedRecovery;

const RISK_CHECK_EXAMPLES: Readonly<RiskCheckInputs> = {
    losses: '0',
    risk: '250',
    wins: '0',
};

const RISK_CHECK_FIELDS = [
    'risk',
    'losses',
    'wins',
] as const satisfies readonly (keyof RiskCheckInputs)[];

const VERDICT_TONE: Readonly<Record<NextTradeRiskVerdict, StatusTone>> = {
    [NextTradeRiskVerdict.AboveDocumented]: StatusTone.Fail,
    [NextTradeRiskVerdict.AboveDp]: StatusTone.Warn,
    [NextTradeRiskVerdict.WithinPlan]: StatusTone.Pass,
};

export function ProposedRiskCheck({
    accountId,
    check,
    cushion,
    inputMessage,
    inputs,
    notRunReason,
    occurredOn,
    onChange,
    recorded,
    risk,
}: {
    readonly accountId: string;
    readonly check: null | RiskCheckView;
    readonly cushion: null | number;
    readonly inputMessage: null | string;
    readonly inputs: RiskCheckInputs;
    readonly notRunReason: null | string;
    readonly occurredOn: string;
    readonly onChange: (inputs: RiskCheckInputs) => void;
    readonly recorded: null | RecordedRiskCheck;
    readonly risk: null | number;
}) {
    const { format, t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.violation.create.mutationOptions({
            onError: (error) => {
                toast.error(errorMessage(error));
            },
            onSuccess: () => {
                toast.success(t('riskCheck.violationRecorded'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const violations = useQuery(
        api.propAccounts.violation.list.queryOptions({ accountId }),
    );
    const loggedDecisionId = create.isSuccess
        ? create.variables.decisionId
        : null;
    const logViolation = (decisionId: string) => {
        create.mutate({
            accountId,
            costCents: null,
            decisionId,
            kind: VIOLATION_KIND,
            note: null,
            occurredOn,
        });
    };

    return (
        <>
            <FieldRow columns={3}>
                {RISK_CHECK_FIELDS.map((field) => (
                    <Field key={field}>
                        <FieldLabel htmlFor={`risk-check-${field}`}>
                            {t(`riskCheck.field.${field}`)}
                        </FieldLabel>
                        <TypedNumberInput
                            aria-label={t(`riskCheck.field.${field}`)}
                            id={`risk-check-${field}`}
                            inputMode="decimal"
                            onChange={(value) => {
                                onChange({ ...inputs, [field]: value });
                            }}
                            placeholder={RISK_CHECK_EXAMPLES[field]}
                            value={inputs[field]}
                        />
                    </Field>
                ))}
            </FieldRow>
            {inputMessage !== null && <FieldError>{inputMessage}</FieldError>}
            {notRunReason !== null && (
                <p className="text-sm text-muted-foreground">{notRunReason}</p>
            )}
            {check === null &&
                inputMessage === null &&
                notRunReason === null && (
                    <p className="text-sm text-muted-foreground">
                        {t('riskCheck.waiting')}
                    </p>
                )}
            {check !== null && (
                <VerdictBlock
                    remaining={
                        cushion === null || risk === null
                            ? null
                            : cushion - risk
                    }
                    view={check}
                    violation={null}
                />
            )}
            {recorded !== null && (
                <div className="flex flex-col gap-1">
                    <LoadNotice
                        noun={t('riskCheck.recordedViolations')}
                        query={violations}
                    />
                    <p className="text-sm font-medium">
                        {t('riskCheck.recordedRisk', {
                            risk: format.currency(recorded.risk, 2),
                        })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {recorded.basisText}
                    </p>
                    <VerdictBlock
                        remaining={null}
                        view={recorded.view}
                        violation={{
                            isLogged:
                                loggedDecisionId === recorded.decisionId ||
                                hasViolationForDecision(
                                    violations.data ?? [],
                                    recorded.decisionId,
                                    VIOLATION_KIND,
                                ),
                            isPending:
                                create.isPending ||
                                violations.isPending ||
                                violations.isError,
                            onLog: () => {
                                logViolation(recorded.decisionId);
                            },
                        }}
                    />
                </div>
            )}
        </>
    );
}

function remainingText(
    { format, t }: AccountDetailText,
    remaining: null | number,
): string | undefined {
    if (remaining === null) return undefined;
    return remaining > 0
        ? t('riskCheck.remaining', { amount: format.currency(remaining, 2) })
        : t('riskCheck.accountLost');
}

function VerdictBlock({
    remaining,
    view,
    violation,
}: {
    readonly remaining: null | number;
    readonly view: RiskCheckView;
    readonly violation: null | {
        readonly isLogged: boolean;
        readonly isPending: boolean;
        readonly onLog: () => void;
    };
}) {
    const text = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <StatusRow
                detail={remainingText(text, remaining)}
                title={view.verdictText}
                tone={VERDICT_TONE[view.verdict]}
            />
            {view.placementText !== null && (
                <WarningNote className="text-sm">
                    {view.placementText}
                </WarningNote>
            )}
            {violation !== null && view.isViolationOffered && (
                <ViolationControl violation={violation} />
            )}
        </div>
    );
}

function ViolationControl({
    violation,
}: {
    readonly violation: {
        readonly isLogged: boolean;
        readonly isPending: boolean;
        readonly onLog: () => void;
    };
}) {
    const { t } = useText('propAccountDetail');
    if (violation.isLogged) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('riskCheck.violationRecorded')}
            </p>
        );
    }
    return (
        <Button
            className="self-start"
            disabled={violation.isPending}
            onClick={violation.onLog}
            type="button"
            variant="outline"
        >
            {t('riskCheck.logViolation')}
        </Button>
    );
}
