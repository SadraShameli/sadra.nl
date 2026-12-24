'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    useFollowToday,
    useTodayIsoDate,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    emptySnapshotFormValues,
    ledgerOnlySnapshotRules,
    parseSnapshotForm,
    type SnapshotFormResult,
    SnapshotFormResultKind,
    type SnapshotFormValues,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import { SnapshotFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/SnapshotFields';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';
import { AccountTracking, SnapshotField } from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

export function LedgerOnlySnapshotForm({
    accountId,
    onFailure,
}: {
    readonly accountId: string;
    readonly onFailure: (error: unknown) => void;
}) {
    const { format, t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const creation = useMutation(
        api.propAccounts.snapshot.create.mutationOptions(),
    );
    const today = useTodayIsoDate();
    const [values, setValues] = useState<SnapshotFormValues>(() =>
        emptySnapshotFormValues(today),
    );
    useFollowToday({
        isEnabled: true,
        read: () => values[SnapshotField.AsOf],
        today,
        write: (day) => {
            setValues((current) => ({ ...current, [SnapshotField.AsOf]: day }));
        },
    });
    const [checked, setChecked] = useState<null | SnapshotFormResult>(null);
    const invalid =
        checked?.kind === SnapshotFormResultKind.Invalid ? checked : null;

    const save = async () => {
        const parsed = parseSnapshotForm(values, ledgerOnlySnapshotRules());
        setChecked(parsed);
        if (parsed.kind === SnapshotFormResultKind.Invalid) return;
        try {
            await creation.mutateAsync({ ...parsed.snapshot, accountId });
            toast.success(
                t('state.snapshotForm.added', {
                    date: format.date(parsed.snapshot.asOf),
                }),
            );
            setValues(emptySnapshotFormValues(today));
            setChecked(null);
        } catch (error) {
            onFailure(error);
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <form
            aria-label={t('state.snapshotForm.title')}
            className="flex flex-col gap-4"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                void save();
            }}
        >
            <PanelSubheading>{t('state.snapshotForm.title')}</PanelSubheading>
            <SnapshotFields
                fieldWarnings={[]}
                formIssues={invalid?.formIssues ?? []}
                formWarnings={[]}
                issues={invalid?.issues ?? []}
                onChange={(field, value) => {
                    const next = { ...values, [field]: value };
                    setValues(next);
                    if (checked !== null) {
                        setChecked(
                            parseSnapshotForm(next, ledgerOnlySnapshotRules()),
                        );
                    }
                }}
                tracking={AccountTracking.LedgerOnly}
                values={values}
            />
            <Button
                className="self-start"
                disabled={creation.isPending}
                type="submit"
            >
                {t('state.snapshotForm.add')}
            </Button>
        </form>
    );
}
