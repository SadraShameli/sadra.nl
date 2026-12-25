'use client';

import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import type {
    Booking,
    BookingDirection,
    LedgerReference,
} from '~/lib/accounting/core/types';

import {
    LedgerLoadNotice,
    TaxCodeLoadNotice,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingLoadNotices';
import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import { FieldRow } from '~/components/ui/field';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';

import { DialogMode, useDialogSubmitLabels } from './dialogSubmitLabels';
import { directedAmount, useDirectionOptions } from './DirectionBadge';
import { LedgerCombobox } from './LedgerCombobox';
import { SwitchField } from './SwitchField';
import { type TaxCodeOption } from './useTaxCodes';

export interface PurchaseRule {
    direction: BookingDirection;
    display: string;
    ledger: LedgerReference;
    taxCode: string;
}

interface BookingEditValues {
    counterpartLedger: LedgerReference;
    counterpartName: string;
    direction: BookingDirection;
    isRefund: boolean;
    taxCode: string;
}

export function BookingEditDialog({
    booking,
    credentialId,
    ledgerOptions,
    onClose,
    onSave,
    rules,
    taxCodeOptions,
}: {
    booking: Booking;
    credentialId: string;
    ledgerOptions: LedgerReference[];
    onClose: () => void;
    onSave: (patch: Partial<Booking>) => void;
    rules: PurchaseRule[];
    taxCodeOptions: TaxCodeOption[];
}) {
    const { format, t } = useText('accounting.bookings.edit');
    const directionOptions = useDirectionOptions();
    const submitLabels = useDialogSubmitLabels(DialogMode.Edit);
    const purchaseRule = useMemo(
        () =>
            rules.find(
                (r) =>
                    r.direction === 'OUT' &&
                    r.display === booking.counterpartName,
            ) ?? null,
        [rules, booking.counterpartName],
    );
    const payoutRule = useMemo(
        () =>
            rules.find(
                (r) =>
                    r.direction === 'IN' &&
                    r.display === booking.counterpartName,
            ) ?? null,
        [rules, booking.counterpartName],
    );

    const form = useForm<BookingEditValues>({
        defaultValues: {
            counterpartLedger: booking.counterpartLedger,
            counterpartName: booking.counterpartName,
            direction: booking.direction,
            isRefund: booking.isRefund === true,
            taxCode: booking.taxCode,
        },
    });
    const direction = useWatch({ control: form.control, name: 'direction' });
    const toggleRefund = (isChecked: boolean) => {
        form.setValue('isRefund', isChecked, { shouldDirty: true });
        if (isChecked && purchaseRule) {
            form.setValue('counterpartLedger', purchaseRule.ledger, {
                shouldDirty: true,
            });
            form.setValue('taxCode', purchaseRule.taxCode, {
                shouldDirty: true,
            });
        } else if (!isChecked) {
            form.setValue(
                'counterpartLedger',
                payoutRule?.ledger ?? booking.counterpartLedger,
                { shouldDirty: true },
            );
            form.setValue('taxCode', payoutRule?.taxCode ?? booking.taxCode, {
                shouldDirty: true,
            });
        }
    };

    const save = (values: BookingEditValues) => {
        const counterpartName = values.counterpartName.trim();
        if (counterpartName === '') {
            form.setError('counterpartName', {
                message: errorText('validation.enterName'),
            });
            return;
        }
        onSave({
            counterpartLedger: values.counterpartLedger,
            counterpartName,
            direction: values.direction,
            isRefund: values.direction === 'IN' && values.isRefund,
            taxCode: values.taxCode,
        });
        onClose();
    };

    return (
        <FormDialog
            description={`${format.date(booking.date)} · ${format.signedAmount(directedAmount(booking.direction, booking.amountEur), 'EUR')} · ${booking.counterpartName}`}
            form={form}
            onCancel={onClose}
            onSubmit={save}
            pending={false}
            title={t('title')}
            {...submitLabels}
        >
            <LedgerLoadNotice credentialId={credentialId} />
            <TaxCodeLoadNotice credentialId={credentialId} />
            <FormTextField
                control={form.control}
                label={t('counterpart')}
                name="counterpartName"
            />
            <FormControlField
                control={form.control}
                label={t('ledger')}
                name="counterpartLedger"
            >
                {({ field, id }) => (
                    <LedgerCombobox
                        id={id}
                        onChange={field.onChange}
                        options={ledgerOptions}
                        value={field.value}
                    />
                )}
            </FormControlField>
            <FieldRow>
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('direction')}
                    name="direction"
                    options={directionOptions}
                />
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value}
                    label={t('vat')}
                    name="taxCode"
                    options={taxCodeOptions.map(({ code, label }) => ({
                        label,
                        value: code,
                    }))}
                />
            </FieldRow>
            {direction === 'IN' && (
                <Controller
                    control={form.control}
                    name="isRefund"
                    render={({ field }) => (
                        <SwitchField
                            checked={field.value}
                            description={
                                purchaseRule
                                    ? t('reversePurchase', {
                                          ledger: purchaseRule.ledger.label,
                                      })
                                    : t('noPurchaseRule')
                            }
                            isDisabled={!purchaseRule}
                            label={t('refund')}
                            onCheckedChange={toggleRefund}
                        />
                    )}
                />
            )}
        </FormDialog>
    );
}
