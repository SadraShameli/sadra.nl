'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    StoredFormValues,
    useAreStoredValuesPending,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/StoredFormValues';
import { DashboardPage, SaveBar } from '~/components/dashboard';
import {
    useAskBeforeLosingChanges,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { PageTabs } from '~/components/PageTabs';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { FieldError } from '~/components/ui/field';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import {
    isInvalidStoredRecord,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    DEFAULT_FORM_VALUES,
    RULEBOOK_FIELD_NAMES,
    type RulebookFieldName,
    rulebookFormSchema,
    type RulebookFormValues,
    rulebookToFormValues,
} from './rulebookFormValues';
import { type TradingPlanSource } from './rulebookFromTradingPlan';
import {
    AlertsSection,
    BankrollSection,
    BasicsSection,
    EvalSection,
    LiveSection,
    ReviewSection,
} from './RulebookSections';
import {
    RULEBOOK_TAB_ORDER,
    RulebookTab,
    rulebookTabOf,
    sortedByTab,
} from './rulebookTabs';
import { TradingPlanImportDialog } from './TradingPlanImportDialog';

type StoredRulebook = RouterOutputs['propAccounts']['rulebook']['get'];

export function RulebookView({
    title,
    tradingPlan,
}: {
    title: string;
    tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const api = useTRPC();
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const [isOverwriting, setIsOverwriting] = useState(false);
    if (rulebookQuery.data !== undefined) {
        if (isOverwriting) setIsOverwriting(false);
        return (
            <RulebookForm
                isOutdated={rulebookQuery.isError}
                key="stored"
                notice={
                    <StaleDataNotice
                        className="mb-6"
                        queries={[rulebookQuery]}
                        subject="rulebook"
                    />
                }
                stored={rulebookQuery.data}
                title={title}
                tradingPlan={tradingPlan}
            />
        );
    }
    if (
        isOverwriting &&
        (rulebookQuery.isPending ||
            isInvalidStoredRecord(rulebookQuery.error, PropRecord.Rulebook))
    ) {
        return (
            <RulebookForm
                isOutdated={false}
                isReplacing
                notice={
                    <StatusRow
                        className="mb-6"
                        detail={t('overwrite.detail')}
                        title={t('overwrite.title')}
                        tone={StatusTone.Warn}
                    />
                }
                stored={DEFAULT_RULEBOOK}
                title={title}
                tradingPlan={tradingPlan}
            />
        );
    }
    if (rulebookQuery.isPending) {
        return (
            <StoredFormValues isPending>
                <RulebookForm
                    isOutdated
                    key="pending"
                    stored={DEFAULT_RULEBOOK}
                    title={title}
                    tradingPlan={tradingPlan}
                />
            </StoredFormValues>
        );
    }
    const loadError = (
        <QueryErrorNotice
            canRetry
            message={rulebookQuery.error.message}
            title={t('loadFailed')}
        />
    );
    return (
        <DashboardPage description={t('lead')} title={title}>
            {isInvalidStoredRecord(rulebookQuery.error, PropRecord.Rulebook) ? (
                <InvalidRulebookRepair
                    notice={loadError}
                    onOverwrite={() => {
                        setIsOverwriting(true);
                    }}
                />
            ) : (
                loadError
            )}
        </DashboardPage>
    );
}

function InvalidRulebookRepair({
    notice,
    onOverwrite,
}: {
    notice: ReactNode;
    onOverwrite: () => void;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const rulebookReset = useRulebookReset();
    return (
        <div className="flex flex-col gap-4">
            {notice}
            <div className="flex flex-wrap items-center gap-2">
                <ResetRulebookDialog
                    disabled={rulebookReset.isPending}
                    onConfirm={() => {
                        void rulebookReset.reset();
                    }}
                />
                <Button
                    disabled={rulebookReset.isPending}
                    onClick={onOverwrite}
                    type="button"
                >
                    {t('overwrite.button')}
                </Button>
            </div>
        </div>
    );
}

function ResetRulebookDialog({
    disabled,
    onConfirm,
}: {
    disabled: boolean;
    onConfirm: () => void;
}) {
    const { t } = useText('propAccountPages.rulebook');
    return (
        <ConfirmDialog
            confirmLabel={t('reset.button')}
            description={t('reset.description')}
            onConfirm={onConfirm}
            title={t('reset.title')}
        >
            <Button disabled={disabled} type="button" variant="outline">
                <RotateCcw />
                {t('reset.button')}
            </Button>
        </ConfirmDialog>
    );
}

function RulebookForm({
    isOutdated,
    isReplacing = false,
    notice,
    stored,
    title,
    tradingPlan,
}: {
    isOutdated: boolean;
    isReplacing?: boolean;
    notice?: ReactNode;
    stored: StoredRulebook;
    title: string;
    tradingPlan: null | TradingPlanSource;
}) {
    const { t } = useText('propAccountPages.rulebook');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const upsert = useMutation(
        api.propAccounts.rulebook.upsert.mutationOptions(),
    );
    const rulebookReset = useRulebookReset();
    const form = useForm<RulebookFormValues>({
        defaultValues: rulebookToFormValues(stored),
        resolver: zodResolver(rulebookFormSchema, undefined, { raw: true }),
        shouldFocusError: false,
    });
    const isStandard =
        !isReplacing &&
        JSON.stringify(rulebookToFormValues(stored)) ===
            JSON.stringify(DEFAULT_FORM_VALUES);
    const { control } = form;
    const { isDirty } = form.formState;
    useBlockNavigationWhile(isDirty);
    const askBeforeLosing = useAskBeforeLosingChanges();
    const values = useWatch({ control });
    const current = rulebookFormSchema.safeParse(values);
    const parsed = current.success ? current.data : null;
    const isPending = useAreStoredValuesPending();
    const isSaving = upsert.isPending || rulebookReset.isPending;
    const [tab, setTab] = useState(RulebookTab.Basics);
    const [target, setTarget] = useState<null | {
        readonly name: RulebookFieldName;
    }>(null);
    const { setFocus } = form;
    useEffect(() => {
        if (target === null) return;
        const timer = setTimeout(() => {
            setFocus(target.name);
        }, 0);
        return () => {
            clearTimeout(timer);
        };
    }, [setFocus, target]);

    const openField = (name: RulebookFieldName) => {
        setTab(rulebookTabOf(name));
        setTarget({ name });
    };
    const wrongFields = current.success
        ? []
        : wrongFieldsOf(current.error.issues);
    const openFirstWrongField = () => {
        const [first] = wrongFields;
        if (first !== undefined) openField(first);
    };
    const isWrongShown = form.formState.isSubmitted && wrongFields.length > 0;

    const onSubmit = form.handleSubmit(async (raw) => {
        try {
            const saved = await upsert.mutateAsync(
                rulebookFormSchema.parse(raw),
            );
            form.reset(rulebookToFormValues(saved));
            toast.success(t('actions.saved'));
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    }, openFirstWrongField);

    const sectionOf = (shown: RulebookTab): ReactNode => {
        switch (shown) {
            case RulebookTab.Alerts: {
                return <AlertsSection control={control} />;
            }
            case RulebookTab.Bankroll: {
                return <BankrollSection control={control} />;
            }
            case RulebookTab.Basics: {
                return (
                    <BasicsSection
                        control={control}
                        onOpenField={openField}
                        parsed={parsed}
                    />
                );
            }
            case RulebookTab.Evals: {
                return <EvalSection control={control} />;
            }
            case RulebookTab.Live: {
                return <LiveSection control={control} />;
            }
            case RulebookTab.Review: {
                return <ReviewSection control={control} />;
            }
        }
    };

    return (
        <DashboardPage
            actions={
                <>
                    <TradingPlanImportDialog
                        onApply={(imported) => {
                            form.reset(rulebookToFormValues(imported), {
                                keepDefaultValues: true,
                            });
                            toast.success(t('import.imported'));
                        }}
                        onUnreadable={() => {
                            void form.trigger();
                            openFirstWrongField();
                        }}
                        parsed={parsed}
                        tradingPlan={tradingPlan}
                    />
                    <ResetRulebookDialog
                        disabled={isSaving || isPending || isStandard}
                        onConfirm={() => {
                            void rulebookReset.reset(() => {
                                form.reset(
                                    rulebookToFormValues(DEFAULT_RULEBOOK),
                                );
                            });
                        }}
                    />
                </>
            }
            description={t('lead')}
            title={title}
        >
            {notice}
            <form
                aria-busy={isPending || undefined}
                className="app-prop-accounts__rulebook-form flex flex-col gap-6"
                inert={isPending}
                noValidate
                onSubmit={(event) => {
                    void onSubmit(event);
                }}
            >
                <PageTabs
                    defaultValue={RulebookTab.Basics}
                    onValueChange={setTab}
                    tabs={RULEBOOK_TAB_ORDER.map((shown) => ({
                        content: (
                            <div className="flex flex-col gap-6">
                                {sectionOf(shown)}
                            </div>
                        ),
                        label: t(`tab.${shown}`),
                        value: shown,
                    }))}
                    value={tab}
                />
                {form.formState.errors.root?.message !== undefined && (
                    <FieldError>
                        {form.formState.errors.root.message}
                    </FieldError>
                )}
                <SaveBar
                    cancel={
                        isDirty && (
                            <Button
                                disabled={isSaving}
                                onClick={() => {
                                    askBeforeLosing(() => {
                                        form.reset();
                                    });
                                }}
                                type="button"
                                variant="outline"
                            >
                                {t('actions.discard')}
                            </Button>
                        )
                    }
                    message={
                        isWrongShown && (
                            <Button
                                className="h-auto p-0 text-left whitespace-normal text-ink underline"
                                onClick={openFirstWrongField}
                                type="button"
                                variant="link"
                            >
                                {t('actions.wrongFields', {
                                    count: wrongFields.length,
                                })}
                            </Button>
                        )
                    }
                    note={isDirty && t('actions.unsaved')}
                    save={
                        <Button
                            disabled={
                                isSaving ||
                                isOutdated ||
                                !(isDirty || isReplacing)
                            }
                            type="submit"
                        >
                            {t('actions.save')}
                        </Button>
                    }
                />
            </form>
        </DashboardPage>
    );
}

function useRulebookReset() {
    const { t } = useText('propAccountPages.rulebook');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const resetRulebook = useMutation(
        api.propAccounts.rulebook.reset.mutationOptions(),
    );
    const reset = async (onReset?: () => void) => {
        try {
            await resetRulebook.mutateAsync();
            onReset?.();
            toast.success(t('reset.done'));
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };
    return { isPending: resetRulebook.isPending, reset };
}

function wrongFieldsOf(
    issues: readonly { readonly path: readonly PropertyKey[] }[],
): readonly RulebookFieldName[] {
    const wrong = new Set(issues.map((issue) => issue.path.join('.')));
    return sortedByTab(RULEBOOK_FIELD_NAMES.filter((name) => wrong.has(name)));
}
