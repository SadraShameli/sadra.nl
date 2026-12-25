'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Layers,
    Pencil,
    Plus,
    Trash2,
    UserMinus,
    UserPlus,
} from 'lucide-react';
import {
    Fragment,
    type ReactNode,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { toast } from 'sonner';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import {
    type CopyGroupMember,
    type CopyGroupRow,
    copyGroupRows,
    stageConflictsOf,
    stageRosterOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { LoadFailuresNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    type RowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { AssignAccountDialog } from './AssignAccountDialog';
import { type CopyGroupsText } from './copyGroupSimulationModel';
import { copyGroupSizingSectionsOf } from './copyGroupSizingModel';
import { GroupNameDialog } from './GroupNameDialog';
import {
    GroupSizingSection,
    type GroupSizingView,
    GroupSizingViewKind,
} from './GroupSizingSection';

export function CopyGroupsView({
    title,
    userId,
}: {
    readonly title: string;
    readonly userId: string;
}) {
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
    const queryClient = useQueryClient();
    const [isAdding, setIsAdding] = useState(false);
    const create = useMutation(
        api.propAccounts.copyGroup.create.mutationOptions({
            onSuccess: (_group, variables) => {
                toast.success(t('create.created', { name: variables.name }));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const addButton = (
        <Button
            disabled={isOutdated || overview === null}
            onClick={() => {
                setIsAdding(true);
            }}
            type="button"
        >
            <Plus />
            {t('create.submit')}
        </Button>
    );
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
                action={addButton}
                description={t('lead')}
                title={title}
                titleReference={headingReference}
            />
            <GroupNameDialog
                isOpen={isAdding}
                isOutdated={isOutdated}
                onOpenChange={setIsAdding}
                onSave={(name) => create.mutateAsync({ name })}
                submitLabel={t('create.submit')}
                title={t('create.submit')}
            />
            <div className="flex flex-col gap-6">
                <StaleDataNotice
                    queries={[groupsQuery, accountsQuery, ...sizingQueries]}
                    subject="copy groups data"
                />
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
                        <PendingUnassignedSection />
                    </>
                )}
                {overview !== null && (
                    <>
                        {overview.groups.length === 0 ? (
                            <EmptyStatePanel
                                action={
                                    accounts?.length === 0 ? (
                                        <Button asChild variant="outline">
                                            <Link
                                                href={
                                                    routes.propCalculator
                                                        .accounts.new
                                                }
                                            >
                                                <Plus />
                                                {t('addAccount')}
                                            </Link>
                                        </Button>
                                    ) : undefined
                                }
                                description={t(
                                    accounts?.length === 0
                                        ? 'emptyWithoutAccounts'
                                        : 'emptyDescription',
                                )}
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
                        {overview.unassigned.length > 0 && (
                            <UnassignedSection
                                groups={overview.groups}
                                isOutdated={isOutdated}
                                members={overview.unassigned}
                            />
                        )}
                    </>
                )}
            </div>
        </>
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
                size="icon-sm"
                type="button"
                variant="ghost"
            >
                <Trash2 />
            </Button>
        </ConfirmDialog>
    );
}

function doesFit(row: CopyGroupRow, candidate: CopyGroupMember): boolean {
    return stageConflictsOf(row, candidate.stage).length === 0;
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
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const headingId = useId();
    const headingReference = useRef<HTMLHeadingElement>(null);
    const [isRenaming, setIsRenaming] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const { group } = row;
    const assign = useAssignAccount();
    const update = useMutation(
        api.propAccounts.copyGroup.update.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(api.propAccounts.pathFilter()),
        }),
    );
    const fitting = candidates.filter((candidate) => doesFit(row, candidate));
    const removeMember = (member: CopyGroupMember) => {
        assign.mutate(
            { accountId: member.id, copyGroupId: null },
            {
                onError: (error) => {
                    toast.error(error.message);
                },
                onSuccess: () => {
                    headingReference.current?.focus();
                },
            },
        );
    };
    const memberList = (members: readonly CopyGroupMember[]) => (
        <MemberList>
            {members.map((member) => (
                <MemberItem
                    action={{
                        icon: UserMinus,
                        kind: RowActionKind.Select,
                        label: t('members.removeFrom', { group: group.name }),
                        onSelect: () => {
                            removeMember(member);
                        },
                    }}
                    isPending={assign.isPending || isOutdated}
                    isStageShown={row.isMixedStage}
                    key={member.id}
                    member={member}
                />
            ))}
        </MemberList>
    );

    return (
        <section aria-labelledby={headingId}>
            <ToolPanel
                actions={
                    <>
                        {fitting.length > 0 && (
                            <Button
                                aria-label={t('members.addTo', {
                                    group: group.name,
                                })}
                                disabled={assign.isPending || isOutdated}
                                onClick={() => {
                                    setIsAdding(true);
                                }}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <Plus />
                                {t('addAccount')}
                            </Button>
                        )}
                        <Button
                            aria-label={t('rename.button', {
                                name: group.name,
                            })}
                            onClick={() => {
                                setIsRenaming(true);
                            }}
                            size="icon-sm"
                            type="button"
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
                description={groupSummary(text, row)}
                title={group.name}
                titleId={headingId}
                titleReference={headingReference}
            >
                <GroupNameDialog
                    initialName={group.name}
                    isOpen={isRenaming}
                    isOutdated={isOutdated}
                    onOpenChange={setIsRenaming}
                    onSave={(name) =>
                        update.mutateAsync({
                            id: group.id,
                            name,
                            notes: group.notes,
                        })
                    }
                    submitLabel={t('rename.save')}
                    title={t('rename.button', { name: group.name })}
                />
                <AssignAccountDialog
                    isOpen={isAdding}
                    isOutdated={isOutdated}
                    label={t('members.account')}
                    onAssign={(accountId) =>
                        assign.mutateAsync({
                            accountId,
                            copyGroupId: group.id,
                        })
                    }
                    onOpenChange={setIsAdding}
                    options={fitting.map((candidate) => ({
                        label: t('members.option', {
                            firm: candidate.firmName,
                            label: candidate.label,
                        }),
                        value: candidate.id,
                    }))}
                    placeholder={t('members.choose')}
                    submitLabel={t('addAccount')}
                    title={t('members.addTo', { group: group.name })}
                />
                {group.notes !== null && group.notes !== '' && (
                    <p className="m-0 text-sm whitespace-pre-line text-ink-muted">
                        {group.notes}
                    </p>
                )}
                {row.isMixedStage && (
                    <StatusRow
                        detail={mixedStageAdvice(text, accountsText, row)}
                        title={t('mixedStages.title')}
                        tone={StatusTone.Warn}
                    />
                )}
                {row.members.length > 0 && memberList(row.members)}
                {row.members.length > 0 && (
                    <GroupSizingSection row={row} sizing={sizing} />
                )}
                {row.otherMembers.length > 0 && (
                    <div className="flex flex-col gap-2 border-t border-line pt-4">
                        <PanelSubheading info={t('members.inactiveInfo')}>
                            {t('members.inactive')}
                        </PanelSubheading>
                        {memberList(row.otherMembers)}
                    </div>
                )}
            </ToolPanel>
        </section>
    );
}

function groupSummary(
    { format, t }: CopyGroupsText,
    row: CopyGroupRow,
): string {
    const firms = format.conjunctionList(row.firmNames);
    if (row.stage === null) {
        return row.firmNames.length === 0
            ? row.stageSummary
            : t('mixedSummary', { firms, stages: row.stageSummary });
    }
    return t('summary', {
        count: row.members.length,
        firms,
        stage: row.stage,
    });
}

function MemberItem({
    action,
    isPending,
    isStageShown,
    member,
}: {
    readonly action: null | RowAction;
    readonly isPending: boolean;
    readonly isStageShown: boolean;
    readonly member: CopyGroupMember;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <li className="flex min-h-12 items-center justify-between gap-2 py-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <Link
                    className="font-medium underline-offset-4 hover:underline"
                    href={routes.propCalculator.accounts.detail(member.id)}
                >
                    {member.label}
                </Link>
                {isStageShown && <Badge>{member.stageLabel}</Badge>}
                <span className="text-ink-muted">{member.firmName}</span>
                {member.isArchived && <Badge>{t('archived')}</Badge>}
            </div>
            {action !== null && (
                <RowActionsMenu
                    actions={[action]}
                    isPending={isPending}
                    label={member.label}
                />
            )}
        </li>
    );
}

function MemberList({ children }: { readonly children: ReactNode }) {
    return (
        <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
            {children}
        </ul>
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

function PendingGroupSection() {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <ToolPanel
            actions={
                <>
                    <Button disabled size="sm" type="button" variant="outline">
                        <Plus />
                        {t('addAccount')}
                    </Button>
                    <Button
                        aria-hidden
                        disabled
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                    >
                        <Pencil />
                    </Button>
                    <Button
                        aria-hidden
                        disabled
                        size="icon-sm"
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
            <PendingMembers rows={2} />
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
        </ToolPanel>
    );
}

function PendingMembers({ rows }: { readonly rows: number }) {
    return (
        <MemberList>
            {Array.from({ length: rows }, (_, index) => (
                <li
                    className="flex min-h-12 items-center gap-2 py-1.5 text-sm"
                    key={index}
                >
                    <SkeletonText className="w-32" />
                    <SkeletonText className="w-20" />
                </li>
            ))}
        </MemberList>
    );
}

function PendingUnassignedSection() {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <ToolPanel title={t('unassignedTitle')}>
            <PendingMembers rows={2} />
        </ToolPanel>
    );
}

function UnassignedSection({
    groups,
    isOutdated,
    members,
}: {
    readonly groups: readonly CopyGroupRow[];
    readonly isOutdated: boolean;
    readonly members: readonly CopyGroupMember[];
}) {
    const { t } = useText('propAccountPages.copyGroups');
    const headingId = useId();
    const assign = useAssignAccount();
    const [openedId, setOpenedId] = useState<null | string>(null);
    return (
        <section aria-labelledby={headingId}>
            <ToolPanel title={t('unassignedTitle')} titleId={headingId}>
                <MemberList>
                    {members.map((member) => {
                        const fitting = groups.filter((row) =>
                            doesFit(row, member),
                        );
                        return (
                            <Fragment key={member.id}>
                                <MemberItem
                                    action={
                                        fitting.length === 0
                                            ? null
                                            : {
                                                  icon: UserPlus,
                                                  kind: RowActionKind.Select,
                                                  label: t(
                                                      'members.addToGroup',
                                                  ),
                                                  onSelect: () => {
                                                      setOpenedId(member.id);
                                                  },
                                              }
                                    }
                                    isPending={assign.isPending || isOutdated}
                                    isStageShown
                                    member={member}
                                />
                                <AssignAccountDialog
                                    isOpen={openedId === member.id}
                                    isOutdated={isOutdated}
                                    label={t('members.group')}
                                    onAssign={(copyGroupId) =>
                                        assign.mutateAsync({
                                            accountId: member.id,
                                            copyGroupId,
                                        })
                                    }
                                    onOpenChange={(isOpen) => {
                                        setOpenedId(isOpen ? member.id : null);
                                    }}
                                    options={fitting.map(({ group }) => ({
                                        label: group.name,
                                        value: group.id,
                                    }))}
                                    placeholder={t('members.chooseGroup')}
                                    submitLabel={t('members.addToGroup')}
                                    title={t('members.addAccountToGroup', {
                                        account: member.label,
                                    })}
                                />
                            </Fragment>
                        );
                    })}
                </MemberList>
            </ToolPanel>
        </section>
    );
}

function useAssignAccount() {
    const api = useTRPC();
    const queryClient = useQueryClient();
    return useMutation(
        api.propAccounts.copyGroup.assign.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(api.propAccounts.pathFilter()),
        }),
    );
}
