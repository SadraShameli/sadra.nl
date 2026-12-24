'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';

import { LoadNotice } from '~/components/LoadedContent';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { WarningNote } from '~/components/WarningNote';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import { RuleViolationKind } from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

import {
    hasViolationForDecision,
    type RecordedRiskCheck,
    type RiskCheckInputs,
    type RiskCheckView,
} from './riskCheckModel';

const VIOLATION_KIND = RuleViolationKind.ForcedRecovery;

const RISK_CHECK_FIELDS = [
    'losses',
    'risk',
    'wins',
] as const satisfies readonly (keyof RiskCheckInputs)[];

export function ProposedRiskCheck({
    accountId,
    check,
    inputMessage,
    inputs,
    notRunReason,
    occurredOn,
    onChange,
    recorded,
}: {
    readonly accountId: string;
    readonly check: null | RiskCheckView;
    readonly inputMessage: null | string;
    readonly inputs: RiskCheckInputs;
    readonly notRunReason: null | string;
    readonly occurredOn: string;
    readonly onChange: (inputs: RiskCheckInputs) => void;
    readonly recorded: null | RecordedRiskCheck;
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
        <div className="flex flex-col gap-3">
            <div className="grid gap-4 md:grid-cols-3">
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
                            value={inputs[field]}
                        />
                    </Field>
                ))}
            </div>
            {inputMessage !== null && <FieldError>{inputMessage}</FieldError>}
            {notRunReason !== null && (
                <p className="text-sm text-muted-foreground">{notRunReason}</p>
            )}
            {check !== null && <VerdictBlock view={check} violation={null} />}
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
        </div>
    );
}

function VerdictBlock({
    view,
    violation,
}: {
    readonly view: RiskCheckView;
    readonly violation: null | {
        readonly isLogged: boolean;
        readonly isPending: boolean;
        readonly onLog: () => void;
    };
}) {
    return (
        <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-sm" role="status">
                {view.stopText !== null && (
                    <Lock aria-hidden="true" className="size-4" />
                )}
                {view.verdictText}
            </p>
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
