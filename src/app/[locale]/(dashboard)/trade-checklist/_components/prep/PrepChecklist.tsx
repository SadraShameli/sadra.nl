'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Trash2 } from 'lucide-react';
import { useId, useTransition } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';

import { InfoNote } from '~/components/InfoNote';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { reportActionFailure } from '~/components/reportActionFailure';
import { SwitchCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import { Field, FieldLabel } from '~/components/ui/field';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { Textarea } from '~/components/ui/textarea';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { prepChecksSchema } from '~/lib/schemas/trading';
import { deletePrep, savePrep } from '~/lib/trading/actions';
import {
    PREP_CHECK_KEYS,
    type PrepCheckKey,
    type PrepChecks,
} from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

const prepFormSchema = z.object({
    checks: prepChecksSchema,
    notes: z.string(),
});

interface PrepChecklistProperties {
    date: string;
    existing: DailyPreparationRow | null;
    initialChecks: PrepChecks;
    initialNotes: string;
    isToday: boolean;
    planId: null | string;
}

export function PrepChecklist({
    date,
    existing,
    initialChecks,
    initialNotes,
    isToday,
    planId,
}: PrepChecklistProperties) {
    type PrepFormValues = z.infer<typeof prepFormSchema>;
    const { format, t } = useText('tradeChecklist');
    const router = useRouter();
    const isPagePending = useIsPagePending();
    const [pending, startTransition] = useTransition();

    const form = useForm<PrepFormValues>({
        defaultValues: { checks: initialChecks, notes: initialNotes },
        resolver: zodResolver(prepFormSchema),
    });
    useBlockNavigationWhile(form.formState.isDirty);
    const formId = useId();
    const checks = useWatch({ control: form.control, name: 'checks' });

    const completed = PREP_CHECK_KEYS.filter((k) => checks[k]).length;
    const score = (completed / PREP_CHECK_KEYS.length) * 100;

    const toggle = (key: PrepCheckKey) => {
        if (!isToday) return;
        const wasChecked = checks[key];
        form.setValue(
            'checks',
            { ...checks, [key]: !wasChecked },
            {
                shouldDirty: true,
            },
        );
    };

    const save = form.handleSubmit((values) => {
        startTransition(async () => {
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
        if (!existing) return;
        startTransition(async () => {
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
            className={cn(
                'app-trade-checklist__prep-checklist',
                'flex flex-col gap-4',
            )}
            onSubmit={save}
        >
            <div>
                <div className="flex items-baseline justify-between">
                    <PanelSubheading>
                        {t('prep.disciplineScore')}
                    </PanelSubheading>
                    <span className="font-mono text-sm">
                        {isPagePending ? (
                            <SkeletonText className="w-20" />
                        ) : (
                            <>
                                {completed} / {PREP_CHECK_KEYS.length} ·{' '}
                                {format.decimal(score, 0)}%
                            </>
                        )}
                    </span>
                </div>
                <Progress className="mt-2 h-2" value={score} />
            </div>

            <div
                className={cn(
                    'app-trade-checklist__prep-items',
                    'grid gap-2 md:grid-cols-2',
                )}
            >
                {PREP_CHECK_KEYS.map((key) => (
                    <SwitchCard
                        checked={checks[key]}
                        className="app-trade-checklist__prep-item"
                        description={t(`prep.hints.${key}`)}
                        disabled={!isToday || pending}
                        id={`prep-${key}`}
                        key={key}
                        label={t(`prep.checks.${key}`)}
                        onCheckedChange={() => toggle(key)}
                    />
                ))}
            </div>

            <Controller
                control={form.control}
                name="notes"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                            className="text-sm"
                            htmlFor={`${formId}-notes`}
                        >
                            {t('shared.notes')}
                        </FieldLabel>
                        <Textarea
                            aria-invalid={fieldState.invalid}
                            disabled={!isToday || pending}
                            id={`${formId}-notes`}
                            placeholder={t('prep.notesPlaceholder')}
                            rows={3}
                            {...field}
                        />
                    </Field>
                )}
            />

            {isToday && (
                <div className="flex justify-end gap-2">
                    {existing && (
                        <Button
                            disabled={pending}
                            onClick={remove}
                            type="button"
                            variant="ghost"
                        >
                            <Trash2 className="mr-1 size-4" />
                            {t('prep.clearDay')}
                        </Button>
                    )}
                    <Button disabled={pending} type="submit">
                        <Save className="mr-1 size-4" />
                        {t(existing ? 'prep.update' : 'prep.save')}
                    </Button>
                </div>
            )}

            {!isToday && <InfoNote>{t('prep.readOnly')}</InfoNote>}
        </form>
    );
}
