'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    type SnapshotFormResult,
    SnapshotFormResultKind,
    type SnapshotFormValues,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import { SnapshotFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/SnapshotFields';
import {
    EditDialogCancel,
    EditDialogContent,
} from '~/components/EditDialogContent';
import { focusFirstField } from '~/components/focusFirstField';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { useText } from '~/lib/i18n/useText';
import { AccountTracking, SnapshotField } from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

import {
    balanceFormValuesOf,
    type BalanceRow,
    balanceRulesOf,
    balanceWarningsOf,
    checkBalanceForm,
    type NewBalanceContext,
    type NewBalanceValues,
    newBalanceValuesOf,
    previousValueNoteOf,
} from './balanceForm';
import { SaveFailureNotice } from './SaveFailureNotice';
import { useSaveFailure } from './useSaveFailure';

const INVALID_FIELD = '[aria-invalid="true"]';

interface BalanceDialogProperties {
    readonly accountId: string;
    readonly context: NewBalanceContext;
    readonly editing: BalanceRow | null;
    readonly onClose: () => void;
    readonly onFailure: (error: unknown) => void;
}

export function BalanceDialog({
    isOpen,
    ...form
}: BalanceDialogProperties & { readonly isOpen: boolean }) {
    return (
        <Dialog
            onOpenChange={(next) => {
                if (!next) form.onClose();
            }}
            open={isOpen}
        >
            {isOpen && <BalanceForm {...form} />}
        </Dialog>
    );
}

function BalanceForm({
    accountId,
    context,
    editing,
    onClose,
    onFailure,
}: BalanceDialogProperties) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.snapshot.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.snapshot.update.mutationOptions(),
    );
    const today = useTodayIsoDate();
    const [{ carriedFrom, previous, values: started }] =
        useState<NewBalanceValues>(() =>
            editing === null
                ? newBalanceValuesOf(context, today)
                : {
                      carriedFrom: null,
                      previous: null,
                      values: balanceFormValuesOf(editing),
                  },
        );
    const [initial, setInitial] = useState(started);
    const [values, setValues] = useState(initial);
    useFollowToday({
        isEnabled: editing === null,
        read: () => values[SnapshotField.AsOf],
        today,
        write: (day) => {
            const onDay = (current: SnapshotFormValues) => ({
                ...current,
                [SnapshotField.AsOf]: day,
            });
            setInitial(onDay);
            setValues(onDay);
        },
    });
    const [checked, setChecked] = useState<null | SnapshotFormResult>(null);
    const failure = useSaveFailure(onFailure);
    const form = useRef<HTMLFormElement>(null);
    const invalid =
        checked?.kind === SnapshotFormResultKind.Invalid ? checked : null;
    const warnings = balanceWarningsOf(context, values);
    const isSaving = create.isPending || update.isPending;

    const save = async () => {
        const result = checkBalanceForm(context, values);
        setChecked(result);
        if (result.kind === SnapshotFormResultKind.Invalid) {
            requestAnimationFrame(() => {
                form.current
                    ?.querySelector<HTMLElement>(INVALID_FIELD)
                    ?.focus();
            });
            return;
        }
        const { source, ...snapshot } = result.snapshot;
        failure.clear();
        try {
            await (editing === null
                ? create.mutateAsync({ ...snapshot, accountId, source })
                : update.mutateAsync({ ...snapshot, id: editing.id }));
            toast.success(
                t(
                    editing === null
                        ? 'state.snapshotForm.added'
                        : 'state.snapshotForm.saved',
                    { date: format.date(snapshot.asOf) },
                ),
            );
            onClose();
        } catch (error) {
            failure.report(error);
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };
    const fields = {
        fieldWarnings: warnings.fieldWarnings,
        formIssues: invalid?.formIssues ?? [],
        formWarnings: warnings.formWarnings,
        issues: invalid?.issues ?? [],
        noteOf: (field: SnapshotField) =>
            previousValueNoteOf(text, previous, field),
        onChange: (field: SnapshotField, value: string) => {
            const next = { ...values, [field]: value };
            setValues(next);
            if (checked !== null) setChecked(checkBalanceForm(context, next));
        },
        values,
    };

    return (
        <EditDialogContent
            className="sm:max-w-3xl"
            isDirty={Object.values(SnapshotField).some(
                (field) => values[field] !== initial[field],
            )}
            isSaving={isSaving}
            onDiscard={onClose}
            onOpenAutoFocus={focusFirstField}
        >
            <form
                className="flex flex-col gap-5"
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    void save();
                }}
                ref={form}
            >
                <DialogHeader>
                    <DialogTitle>
                        {t(
                            editing === null
                                ? 'state.snapshotForm.add'
                                : 'state.snapshotForm.edit',
                        )}
                    </DialogTitle>
                </DialogHeader>
                <div
                    className="flex flex-col gap-4"
                    data-slot="form-dialog-fields"
                >
                    {carriedFrom !== null && (
                        <p className="text-sm text-muted-foreground">
                            {t('state.snapshotForm.carriedOver', {
                                date: format.date(carriedFrom),
                            })}
                        </p>
                    )}
                    {context.plan === null ? (
                        <SnapshotFields
                            {...fields}
                            tracking={AccountTracking.LedgerOnly}
                        />
                    ) : (
                        <SnapshotFields
                            {...fields}
                            rules={balanceRulesOf(
                                context,
                                values[SnapshotField.AsOf],
                            )}
                        />
                    )}
                    <SaveFailureNotice message={failure.message} />
                </div>
                <DialogFooter>
                    <EditDialogCancel />
                    <Button disabled={isSaving} type="submit">
                        {t(
                            editing === null
                                ? 'state.snapshotForm.add'
                                : 'state.snapshotForm.save',
                        )}
                    </Button>
                </DialogFooter>
            </form>
        </EditDialogContent>
    );
}
