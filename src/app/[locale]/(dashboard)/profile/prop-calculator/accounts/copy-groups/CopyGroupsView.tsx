'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layers, Pencil, Trash2, UserMinus } from 'lucide-react';
import { useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import {
    type CopyGroupMember,
    copyGroupNameError,
    type CopyGroupRow,
    copyGroupRows,
    memberStateLabel,
    stageConflictsOf,
    stageRosterOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import {
    LoadFailuresNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { useIsPagePending } from '~/components/PendingPage';
import { RowActionKind, RowActionsMenu } from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    PropMutationRejection,
    propRejectionOf,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { type CopyGroupsText } from './copyGroupSimulationModel';
import { copyGroupSizingSectionsOf } from './copyGroupSizingModel';
import {
    GroupSizingSection,
    type GroupSizingView,
    GroupSizingViewKind,
} from './GroupSizingSection';

interface AssignRejection {
    readonly accountLabel: string;
    readonly explanation: null | string;
    readonly message: string;
}

export function CopyGroupsView({ userId }: { readonly userId: string }) {
    const text = useText('propAccountPages.copyGroups');
    const { t } = text;
    const detailText = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const groupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.latestForAll.queryOptions(),
    );
    const headingReference = useRef<HTMLHeadingElement>(null);
    const today = useTodayIsoDate();
    const isHeld = useIsPagePending();
    const groups = groupsQuery.data;
    const accounts = accountsQuery.data;
    const overview = useMemo(
        () =>
            isHeld || groups === undefined || accounts === undefined
                ? null
                : copyGroupRows(detailText, accountsText, groups, accounts),
        [accountsText, detailText, groups, accounts, isHeld],
    );
    const isOutdated = groupsQuery.isError || accountsQuery.isError;
    const sizingQueries = [
        eventsQuery,
        payoutsQuery,
        rulebookQuery,
        snapshotsQuery,
    ];
    const sizingFailure =
        sizingQueries.find((query) => query.isError && query.data === undefined)
            ?.error.message ?? null;
    const sizingSections = useMemo(() => {
        return sizingFailure === null &&
            overview !== null &&
            accounts !== undefined &&
            eventsQuery.data !== undefined &&
            payoutsQuery.data !== undefined &&
            rulebookQuery.data !== undefined &&
            snapshotsQuery.data !== undefined
            ? copyGroupSizingSectionsOf(
                  text,
                  accountsText,
                  engineText,
                  rulebookQuery.data,
                  userId,
                  today,
                  accounts,
                  eventsQuery.data,
                  payoutsQuery.data,
                  snapshotsQuery.data,
                  overview.groups,
              )
            : null;
    }, [
        text,
        accountsText,
        engineText,
        sizingFailure,
        overview,
        accounts,
        eventsQuery.data,
        payoutsQuery.data,
        rulebookQuery.data,
        snapshotsQuery.data,
        today,
        userId,
    ]);
    const sizingViewFor = (groupId: string): GroupSizingView => {
        if (sizingFailure !== null) {
            return { kind: GroupSizingViewKind.Failed };
        }
        const section = sizingSections?.get(groupId);
        return section === undefined
            ? { kind: GroupSizingViewKind.Pending }
            : {
                  kind: GroupSizingViewKind.Ready,
                  section,
              };
    };

    return (
        <>
            <AccountsPageHeader
                description={t('lead')}
                title={t('title')}
                titleReference={headingReference}
            />
            <div className="flex flex-col gap-8">
                <StaleDataNotice
                    queries={[groupsQuery, accountsQuery, ...sizingQueries]}
                    subject="copy groups data"
                />
                <CreateGroupForm isOutdated={isOutdated} />
                <LoadFailuresNotice
                    failures={[
                        { query: groupsQuery, title: t('loadFailed') },
                        {
                            query: accountsQuery,
                            title: t('accountsLoadFailed'),
                        },
                        {
                            query:
                                sizingQueries.find(
                                    (query) =>
                                        query.isError &&
                                        query.data === undefined,
                                ) ?? eventsQuery,
                            title: t('sizing.failed'),
                        },
                    ].flatMap(({ query, title }) =>
                        query.error !== null && query.data === undefined
                            ? { message: query.error.message, title }
                            : [],
                    )}
                />
                {overview === null && !isOutdated && (
                    <>
                        <PendingGroupSection />
                        <UnassignedSection members={null} />
                    </>
                )}
                {overview !== null && (
                    <>
                        {overview.groups.length === 0 ? (
                            <EmptyStatePanel
                                description={t('emptyDescription')}
                                icon={Layers}
                                title={t('emptyTitle')}
                            />
                        ) : (
                            overview.groups.map((row) => (
                                <GroupSection
                                    candidates={overview.unassigned}
                                    isOutdated={isOutdated}
                                    key={row.group.id}
                                    onDeleted={() => {
                                        headingReference.current?.focus();
                                    }}
                                    row={row}
                                    sizing={sizingViewFor(row.group.id)}
                                />
                            ))
                        )}
                        <UnassignedSection members={overview.unassigned} />
                    </>
                )}
            </div>
        </>
    );
}

function candidateLabelOf(
    { t }: CopyGroupsText,
    candidate:
        | undefined
        | {
              readonly firmName: string;
              readonly label: string;
              readonly stageLabel: string;
          },
): string | undefined {
    return candidate === undefined
        ? undefined
        : t('members.option', {
              firm: candidate.firmName,
              label: candidate.label,
              stage: candidate.stageLabel,
          });
}

function conflictExplanation(
    { t }: CopyGroupsText,
    detailText: AccountDetailText,
    row: CopyGroupRow,
    candidate: CopyGroupMember | undefined,
): null | string {
    if (candidate === undefined) return null;
    const conflicts = stageConflictsOf(row, candidate.stage);
    if (conflicts.length === 0) return null;
    const named = conflicts
        .map((member) => {
            const state = memberStateLabel(detailText, member);
            const { label, stageLabel: stage } = member;
            return state === null
                ? t('conflict.member', { label, stage })
                : t('conflict.memberWithState', { label, stage, state });
        })
        .join(', ');
    return t('conflict.explanation', {
        candidate: candidate.label,
        group: row.group.name,
        members: named,
        stage: candidate.stageLabel,
    });
}

function CreateGroupForm({ isOutdated }: { readonly isOutdated: boolean }) {
    const { t } = useText('propAccountPages.copyGroups');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const inputId = useId();
    const errorId = useId();
    const [name, setName] = useState('');
    const [error, setError] = useState<null | string>(null);
    const create = useMutation(
        api.propAccounts.copyGroup.create.mutationOptions({
            onError: (mutationError) => {
                setError(mutationError.message);
            },
            onSuccess: (_group, variables) => {
                toast.success(t('create.created', { name: variables.name }));
                setName('');
                setError(null);
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    function submit() {
        const problem = copyGroupNameError(name);
        setError(problem);
        if (problem === null) create.mutate({ name: name.trim() });
    }

    return (
        <form
            aria-label={t('create.form')}
            className="flex flex-wrap items-end gap-3"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <Field className="w-auto min-w-64" data-invalid={error !== null}>
                <FieldLabel htmlFor={inputId}>{t('create.name')}</FieldLabel>
                <Input
                    aria-describedby={error === null ? undefined : errorId}
                    aria-invalid={error !== null}
                    id={inputId}
                    onChange={(event) => {
                        setName(event.target.value);
                        setError(null);
                    }}
                    value={name}
                />
            </Field>
            <Button disabled={create.isPending || isOutdated} type="submit">
                {t('create.submit')}
            </Button>
            {error !== null && (
                <FieldError className="basis-full" id={errorId}>
                    {error}
                </FieldError>
            )}
        </form>
    );
}

function DeleteGroupDialog({
    isOutdated,
    onDeleted,
    row,
}: {
    readonly isOutdated: boolean;
    readonly onDeleted: () => void;
    readonly row: CopyGroupRow;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const isDeletedReference = useRef(false);
    const [isOpen, setIsOpen] = useState(false);
    const { group } = row;
    const memberCount = row.members.length + row.otherMembers.length;
    const remove = useMutation(
        api.propAccounts.copyGroup.remove.mutationOptions({
            onError: (error) => {
                setIsOpen(false);
                toast.error(error.message);
            },
            onSuccess: () => {
                isDeletedReference.current = true;
                setIsOpen(false);
                toast.success(t('delete.deleted', { name: group.name }));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    return (
        <ConfirmDialog
            confirmLabel={t('delete.confirm')}
            description={t('delete.description', {
                count: memberCount,
                members: String(memberCount),
            })}
            isPending={remove.isPending}
            onCloseAutoFocus={(event) => {
                if (!isDeletedReference.current) return;
                event.preventDefault();
                onDeleted();
            }}
            onConfirm={(event) => {
                event.preventDefault();
                remove.mutate({ id: group.id });
            }}
            onOpenChange={(open) => {
                if (remove.isPending) return;
                if (open) isDeletedReference.current = false;
                setIsOpen(open);
            }}
            open={isOpen}
            title={t('delete.title', { name: group.name })}
        >
            <Button
                aria-label={t('delete.button', { name: group.name })}
                disabled={remove.isPending || isOutdated}
                size="icon"
                variant="ghost"
            >
                <Trash2 />
            </Button>
        </ConfirmDialog>
    );
}

function GroupSection({
    candidates,
    isOutdated,
    onDeleted,
    row,
    sizing,
}: {
    readonly candidates: readonly CopyGroupMember[];
    readonly isOutdated: boolean;
    readonly onDeleted: () => void;
    readonly row: CopyGroupRow;
    readonly sizing: GroupSizingView;
}) {
    const text = useText('propAccountPages.copyGroups');
    const { t } = text;
    const detailText = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const headingId = useId();
    const selectId = useId();
    const selectErrorId = useId();
    const renameReference = useRef<HTMLButtonElement>(null);
    const groupHeadingReference = useRef<HTMLHeadingElement>(null);
    const [isRenaming, setIsRenaming] = useState(false);
    const [chosenId, setChosenId] = useState('');
    const [chooseError, setChooseError] = useState<null | string>(null);
    const [rejection, setRejection] = useState<AssignRejection | null>(null);
    const { group } = row;
    const membersById = useMemo(
        () =>
            new Map(
                [...row.members, ...row.otherMembers, ...candidates].map(
                    (member) => [member.id, member],
                ),
            ),
        [row.members, row.otherMembers, candidates],
    );
    const assign = useMutation(
        api.propAccounts.copyGroup.assign.mutationOptions({
            onError: (error, variables) => {
                if (
                    propRejectionOf(error)?.reason ===
                    PropMutationRejection.MixedStageCopyGroup
                ) {
                    const candidate = membersById.get(variables.accountId);
                    setRejection({
                        accountLabel:
                            candidate?.label ?? t('conflict.thisAccount'),
                        explanation: conflictExplanation(
                            text,
                            detailText,
                            row,
                            candidate,
                        ),
                        message: error.message,
                    });
                    return;
                }
                toast.error(error.message);
            },
            onSuccess: () => {
                setRejection(null);
                setChosenId('');
                groupHeadingReference.current?.focus();
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    function add() {
        if (candidates.every((candidate) => candidate.id !== chosenId)) {
            setChosenId('');
            setChooseError(t('members.chooseRequired'));
            return;
        }
        setRejection(null);
        assign.mutate({ accountId: chosenId, copyGroupId: group.id });
    }

    function remove(member: CopyGroupMember) {
        setRejection(null);
        assign.mutate({ accountId: member.id, copyGroupId: null });
    }

    return (
        <section aria-labelledby={headingId}>
            <ToolPanel
                actions={
                    <>
                        <Button
                            aria-expanded={isRenaming}
                            aria-label={t('rename.button', {
                                name: group.name,
                            })}
                            onClick={() => {
                                setIsRenaming(true);
                            }}
                            ref={renameReference}
                            size="icon"
                            variant="ghost"
                        >
                            <Pencil />
                        </Button>
                        <DeleteGroupDialog
                            isOutdated={isOutdated}
                            onDeleted={onDeleted}
                            row={row}
                        />
                    </>
                }
                contentClassName="gap-4"
                description={
                    row.firmNames.length === 0
                        ? row.stageSummary
                        : t('stagesAndFirms', {
                              firms: row.firmNames.join(', '),
                              stages: row.stageSummary,
                          })
                }
                title={group.name}
                titleId={headingId}
                titleReference={groupHeadingReference}
            >
                {group.notes !== null && group.notes !== '' && (
                    <p className="text-sm whitespace-pre-line text-muted-foreground">
                        {group.notes}
                    </p>
                )}
                {isRenaming && (
                    <RenameGroupForm
                        isOutdated={isOutdated}
                        onClose={() => {
                            setIsRenaming(false);
                            renameReference.current?.focus();
                        }}
                        row={row}
                    />
                )}
                {row.isMixedStage && (
                    <StatusRow
                        detail={mixedStageAdvice(text, accountsText, row)}
                        title={t('mixedStages.title')}
                        tone={StatusTone.Warn}
                    />
                )}
                {rejection !== null && (
                    <QueryErrorNotice
                        consequence={
                            rejection.explanation === null
                                ? undefined
                                : rejection.message
                        }
                        message={rejection.explanation ?? rejection.message}
                        title={t('conflict.title', {
                            account: rejection.accountLabel,
                            group: group.name,
                        })}
                    />
                )}
                <MemberList
                    groupName={group.name}
                    isPending={assign.isPending || isOutdated}
                    members={row.members}
                    onRemove={remove}
                />
                {row.members.length > 0 && (
                    <GroupSizingSection row={row} sizing={sizing} />
                )}
                {row.otherMembers.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <InfoNote
                            info={t('members.inactiveInfo')}
                            infoTitle={t('members.inactiveTitle')}
                        >
                            {t('members.inactive')}
                        </InfoNote>
                        <MemberList
                            groupName={group.name}
                            isPending={assign.isPending || isOutdated}
                            members={row.otherMembers}
                            onRemove={remove}
                        />
                    </div>
                )}
                {candidates.length > 0 && (
                    <form
                        aria-label={t('members.addForm', { group: group.name })}
                        className="flex flex-wrap items-end gap-3"
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault();
                            add();
                        }}
                    >
                        <Field
                            className="w-auto min-w-64"
                            data-invalid={chooseError !== null}
                        >
                            <FieldLabel htmlFor={selectId}>
                                {t('members.accountToAdd', {
                                    group: group.name,
                                })}
                            </FieldLabel>
                            <Select
                                onValueChange={(value) => {
                                    setChosenId(value);
                                    setChooseError(null);
                                }}
                                value={chosenId}
                            >
                                <SelectTrigger
                                    aria-describedby={
                                        chooseError === null
                                            ? undefined
                                            : selectErrorId
                                    }
                                    aria-invalid={chooseError !== null}
                                    id={selectId}
                                >
                                    <SelectValue
                                        placeholder={t('members.choose')}
                                    >
                                        {candidateLabelOf(
                                            text,
                                            candidates.find(
                                                (candidate) =>
                                                    candidate.id === chosenId,
                                            ),
                                        )}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {candidates.map((candidate) => (
                                        <SelectItem
                                            key={candidate.id}
                                            value={candidate.id}
                                        >
                                            {candidateLabelOf(text, candidate)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Button
                            aria-label={t('members.addTo', {
                                group: group.name,
                            })}
                            disabled={assign.isPending || isOutdated}
                            type="submit"
                            variant="outline"
                        >
                            {t('members.add')}
                        </Button>
                        {chooseError !== null && (
                            <FieldError
                                className="basis-full"
                                id={selectErrorId}
                            >
                                {chooseError}
                            </FieldError>
                        )}
                    </form>
                )}
            </ToolPanel>
        </section>
    );
}

function MemberList({
    groupName,
    isPending,
    members,
    onRemove,
}: {
    readonly groupName: string;
    readonly isPending: boolean;
    readonly members: readonly CopyGroupMember[];
    readonly onRemove: (member: CopyGroupMember) => void;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    if (members.length === 0) return null;
    return (
        <ul className="flex flex-col divide-y rounded-lg border">
            {members.map((member) => (
                <li
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                    key={member.id}
                >
                    <MemberSummary member={member} />
                    <RowActionsMenu
                        actions={[
                            {
                                icon: UserMinus,
                                kind: RowActionKind.Select,
                                label: t('members.removeFrom', {
                                    group: groupName,
                                }),
                                onSelect: () => {
                                    onRemove(member);
                                },
                            },
                        ]}
                        isPending={isPending}
                        label={member.label}
                    />
                </li>
            ))}
        </ul>
    );
}

function MemberSummary({ member }: { readonly member: CopyGroupMember }) {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                className="font-medium underline-offset-4 hover:underline"
                href={routes.propCalculator.accounts.detail(member.id)}
            >
                {member.label}
            </Link>
            <Badge>{member.stageLabel}</Badge>
            <span className="text-xs text-muted-foreground">
                {member.firmName}
            </span>
            {member.isArchived && <Badge>{t('archived')}</Badge>}
        </div>
    );
}

function mixedStageAdvice(
    { format, t }: CopyGroupsText,
    accountsText: AccountsText,
    row: CopyGroupRow,
): string {
    const rosters = stageRosterOf(accountsText, row.members);
    const roster = rosters
        .map(
            ({ members, stageLabel }) =>
                `${stageLabel}: ${members.map((member) => member.label).join(', ')}`,
        )
        .join('. ');
    const stages = format.conjunctionList(
        rosters.map(({ stageLabel }) => stageLabel),
    );
    return t('mixedStages.detail', {
        roster,
        stages,
        summary: row.stageSummary,
    });
}

function PendingAddForm() {
    const { t } = useText('propAccountPages.copyGroups');
    const selectId = useId();
    return (
        <div className="flex flex-wrap items-end gap-3">
            <Field className="w-auto min-w-64">
                <FieldLabel htmlFor={selectId}>
                    <span>
                        <PendingSentence
                            className="w-24"
                            write={(group) =>
                                t('members.accountToAdd', { group })
                            }
                        />
                    </span>
                </FieldLabel>
                <Select disabled value="">
                    <SelectTrigger id={selectId}>
                        <SelectValue placeholder={t('members.choose')} />
                    </SelectTrigger>
                </Select>
            </Field>
            <Button disabled type="button" variant="outline">
                {t('members.add')}
            </Button>
        </div>
    );
}

function PendingGroupSection() {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <ToolPanel
            actions={
                <>
                    <Button
                        aria-hidden
                        disabled
                        size="icon"
                        type="button"
                        variant="ghost"
                    >
                        <Pencil />
                    </Button>
                    <Button
                        aria-hidden
                        disabled
                        size="icon"
                        type="button"
                        variant="ghost"
                    >
                        <Trash2 />
                    </Button>
                </>
            }
            contentClassName="gap-4"
            description={<SkeletonText className="w-40" />}
            title={<SkeletonText className="w-40" />}
        >
            <PendingMembers rowClassName="min-h-12" rows={2} />
            <StatStrip
                isLoading
                items={[
                    {
                        caption: '',
                        id: 'size',
                        label: t('sizing.groupSize'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'exposure',
                        label: t('sizing.maxDailyLoss'),
                        value: null,
                    },
                ]}
            />
            <PendingAddForm />
        </ToolPanel>
    );
}

function PendingMembers({
    rowClassName,
    rows = 1,
}: {
    readonly rowClassName?: string;
    readonly rows?: number;
}) {
    return (
        <ul className="flex flex-col divide-y rounded-lg border">
            {Array.from({ length: rows }, (_, index) => (
                <li
                    className={cn(
                        'flex flex-wrap items-center gap-2 px-3 py-2',
                        rowClassName,
                    )}
                    key={index}
                >
                    <SkeletonText className="w-32" />
                    <PendingBadge className="w-12" />
                    <span className="text-xs">
                        <SkeletonText className="w-16" />
                    </span>
                </li>
            ))}
        </ul>
    );
}

function RenameGroupForm({
    isOutdated,
    onClose,
    row,
}: {
    readonly isOutdated: boolean;
    readonly onClose: () => void;
    readonly row: CopyGroupRow;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const inputId = useId();
    const errorId = useId();
    const { group } = row;
    const [name, setName] = useState(group.name);
    const [error, setError] = useState<null | string>(null);
    const update = useMutation(
        api.propAccounts.copyGroup.update.mutationOptions({
            onError: (mutationError) => {
                setError(mutationError.message);
            },
            onSuccess: () => {
                onClose();
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    function submit() {
        const problem = copyGroupNameError(name);
        setError(problem);
        if (problem === null) {
            update.mutate({
                id: group.id,
                name: name.trim(),
                notes: group.notes,
            });
        }
    }

    return (
        <form
            className="flex flex-wrap items-end gap-3"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <Field className="w-auto min-w-64" data-invalid={error !== null}>
                <FieldLabel htmlFor={inputId}>
                    {t('rename.label', { name: group.name })}
                </FieldLabel>
                <Input
                    aria-describedby={error === null ? undefined : errorId}
                    aria-invalid={error !== null}
                    id={inputId}
                    onChange={(event) => {
                        setName(event.target.value);
                        setError(null);
                    }}
                    value={name}
                />
            </Field>
            <Button disabled={update.isPending || isOutdated} type="submit">
                {t('rename.save')}
            </Button>
            <Button onClick={onClose} type="button" variant="ghost">
                {t('rename.cancel')}
            </Button>
            {error !== null && (
                <FieldError className="basis-full" id={errorId}>
                    {error}
                </FieldError>
            )}
        </form>
    );
}

function UnassignedSection({
    members,
}: {
    readonly members: null | readonly CopyGroupMember[];
}) {
    const { t } = useText('propAccountPages.copyGroups');
    const headingId = useId();
    return (
        <section aria-labelledby={headingId}>
            <ToolPanel title={t('unassignedTitle')} titleId={headingId}>
                {members === null ? (
                    <PendingMembers />
                ) : members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t('unassignedEmpty')}
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y rounded-lg border">
                        {members.map((member) => (
                            <li className="px-3 py-2" key={member.id}>
                                <MemberSummary member={member} />
                            </li>
                        ))}
                    </ul>
                )}
            </ToolPanel>
        </section>
    );
}
