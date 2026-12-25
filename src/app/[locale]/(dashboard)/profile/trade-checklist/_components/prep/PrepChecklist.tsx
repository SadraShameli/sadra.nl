'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Trash2 } from 'lucide-react';
import { type ReactNode, useEffect, useTransition } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { PrepCheckKey, PrepChecks } from '~/lib/trading/types';

import { FormControlField } from '~/components/FormFields';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { reportActionFailure } from '~/components/reportActionFailure';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { Label } from '~/components/ui/label';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { Textarea } from '~/components/ui/textarea';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { prepChecksSchema } from '~/lib/schemas/trading';
import { deletePrep, savePrep } from '~/lib/trading/actions';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';

const FULL_PERCENT = 100;

const prepFormSchema = z.object({
    checks: prepChecksSchema,
    notes: z.string(),
});

export function PrepChecklist({
    date,
    initialChecks,
    initialNotes,
    isDayOver,
    isSaved,
    onUnsavedChange,
    planId,
}: {
    readonly date: string;
    readonly initialChecks: PrepChecks;
    readonly initialNotes: string;
    readonly isDayOver: boolean;
    readonly isSaved: boolean;
    readonly onUnsavedChange: (isUnsaved: boolean) => void;
    readonly planId: null | string;
}) {
    const { format, t } = useText('tradeChecklist');
    const router = useRouter();
    const isPagePending = useIsPagePending();
    const [isBusy, startAction] = useTransition();
    const form = useForm<z.infer<typeof prepFormSchema>>({
        defaultValues: { checks: initialChecks, notes: initialNotes },
        resolver: zodResolver(prepFormSchema),
    });
    const { isDirty } = form.formState;
    useBlockNavigationWhile(isDirty);
    useEffect(() => {
        onUnsavedChange(isDirty);
        return () => onUnsavedChange(false);
    }, [isDirty, onUnsavedChange]);
    const checks = useWatch({ control: form.control, name: 'checks' });
    const done = PREP_CHECK_KEYS.filter((key) => checks[key]).length;

    const save = form.handleSubmit((values) => {
        startAction(async () => {
            try {
                await savePrep({
                    checks: values.checks,
                    date,
                    notes: values.notes.trim() || null,
                    planId,
                });
                form.reset(values);
                router.refresh();
            } catch (error) {
                reportActionFailure(error, t('prep.saveFailed'));
            }
        });
    });

    const remove = () => {
        startAction(async () => {
            try {
                await deletePrep({ date });
                router.refresh();
            } catch (error) {
                reportActionFailure(error, t('prep.deleteFailed'));
            }
        });
    };

    return (
        <form
            className="app-trade-checklist__prep-checklist flex flex-col gap-5"
            noValidate
            onSubmit={save}
        >
            <div className="flex flex-col gap-2">
                <p className="m-0 text-sm tabular-nums">
                    {isPagePending ? (
                        <SkeletonText className="w-24" />
                    ) : (
                        t('prep.done', { done, total: PREP_CHECK_KEYS.length })
                    )}
                </p>
                <Progress
                    aria-label={t('prep.today')}
                    value={(done / PREP_CHECK_KEYS.length) * FULL_PERCENT}
                />
            </div>

            <ul className="app-trade-checklist__prep-items m-0 list-none divide-y divide-line border-y border-line p-0">
                {PREP_CHECK_KEYS.map((key) => (
                    <PrepItem
                        control={
                            <Controller
                                control={form.control}
                                name={`checks.${key}`}
                                render={({ field }) => (
                                    <Checkbox
                                        aria-describedby={`prep-${key}-hint`}
                                        checked={field.value}
                                        disabled={isBusy}
                                        id={`prep-${key}`}
                                        onBlur={field.onBlur}
                                        onCheckedChange={(state) =>
                                            field.onChange(state === true)
                                        }
                                        ref={field.ref}
                                    />
                                )}
                            />
                        }
                        isDone={checks[key]}
                        item={key}
                        key={key}
                    />
                ))}
            </ul>

            <FormControlField
                control={form.control}
                isOptional
                label={t('shared.notes')}
                name="notes"
            >
                {({ field, id }) => (
                    <Textarea
                        disabled={isBusy}
                        id={id}
                        placeholder={t('prep.notesPlaceholder')}
                        rows={3}
                        {...field}
                    />
                )}
            </FormControlField>

            <div className="flex items-center justify-end gap-2">
                <p className="m-0 mr-auto text-sm text-ink-muted" role="status">
                    <span className="max-md:sr-only">
                        {isDirty && t('prep.unsaved')}
                    </span>
                </p>
                {isSaved && !isDayOver && (
                    <ConfirmDialog
                        confirmLabel={t('prep.delete')}
                        description={t('prep.deleteDescription')}
                        isPending={isBusy}
                        onConfirm={remove}
                        title={t('prep.deleteTitle', {
                            date: format.date(date),
                        })}
                    >
                        <Button
                            disabled={isBusy}
                            type="button"
                            variant="destructive-ghost"
                        >
                            <Trash2 />
                            {t('prep.delete')}
                        </Button>
                    </ConfirmDialog>
                )}
                <Button
                    disabled={isBusy || isDayOver || !isDirty}
                    type="submit"
                >
                    <Save />
                    {t('prep.save')}
                </Button>
            </div>
        </form>
    );
}

function PrepItem({
    control,
    isDone,
    item,
}: {
    readonly control: ReactNode;
    readonly isDone: boolean;
    readonly item: PrepCheckKey;
}) {
    const { t } = useText('tradeChecklist');
    const label = t(`prep.checks.${item}`);
    const hint = t(`prep.hints.${item}`);
    return (
        <li
            className="app-trade-checklist__prep-item flex items-center gap-2"
            data-state={isDone ? 'done' : 'open'}
        >
            <Label
                className="grid min-h-12 flex-1 cursor-pointer grid-cols-[1rem_minmax(0,1fr)] items-start gap-x-3 py-2.5 leading-normal font-normal *:[[role=checkbox]]:mt-0.5"
                htmlFor={`prep-${item}`}
            >
                {control}
                <span className="flex flex-col gap-0.5">
                    <span
                        className={
                            isDone ? 'text-ink-muted' : 'font-medium text-ink'
                        }
                    >
                        {label}
                    </span>
                    <span className="text-ink-muted" id={`prep-${item}-hint`}>
                        {hint}
                    </span>
                </span>
            </Label>
        </li>
    );
}
