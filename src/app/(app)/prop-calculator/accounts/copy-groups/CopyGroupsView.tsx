'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layers, Pencil, Trash2, UserMinus } from 'lucide-react';
import Link from 'next/link';
import { useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useTodayIsoDate } from '~/app/(app)/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/(app)/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import {
    type CopyGroupMember,
    copyGroupNameError,
    type CopyGroupRow,
    copyGroupRows,
    memberStateLabel,
    stageConflictsOf,
    stageRosterOf,
} from '~/app/(app)/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/(app)/prop-calculator/accounts/_components/overview/overviewModel';
import {
    LoadFailuresNotice,
    QueryErrorNotice,
} from '~/app/(app)/prop-calculator/accounts/_components/QueryErrorNotice';
import { InfoNote } from '~/components/InfoNote';
import { CardSkeleton } from '~/components/PageSkeleton';
import { RowActionKind, RowActionsMenu } from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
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
import { formatConjunctionList } from '~/lib/format';
import {
    PropMutationRejection,
    propRejectionOf,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { copyGroupSizingSectionsOf } from './copyGroupSizingModel';
import {
    GroupSizingSection,
    type GroupSizingView,
    GroupSizingViewKind,
} from './GroupSizingSection';

const CHOOSE_ACCOUNT = 'Choose an account to add.';

interface AssignRejection {
    readonly accountLabel: string;
    readonly explanation: null | string;
    readonly message: string;
}

export function CopyGroupsView({ userId }: { readonly userId: string }) {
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
    const groups = groupsQuery.data;
    const accounts = accountsQuery.data;
    const overview = useMemo(
        () =>
            groups === undefined || accounts === undefined
                ? null
                : copyGroupRows(groups, accounts),
        [groups, accounts],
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
                description={
                    <>
                        Accounts you trade together through a trade copier.
                        Every member of a group must be in one stage, inactive
                        and archived members included. The active members are
                        sized together as one correlated bet.
                    </>
                }
                title="Copy groups"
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
                        {
                            query: groupsQuery,
                            title: 'Your copy groups could not be loaded',
                        },
                        {
                            query: accountsQuery,
                            title: 'Your accounts could not be loaded',
                        },
                        {
                            query:
                                sizingQueries.find(
                                    (query) =>
                                        query.isError &&
                                        query.data === undefined,
                                ) ?? eventsQuery,
                            title: 'Sizing and exposure could not be checked',
                        },
                    ].flatMap(({ query, title }) =>
                        query.error !== null && query.data === undefined
                            ? { message: query.error.message, title }
                            : [],
                    )}
                />
                {(groupsQuery.isPending || accountsQuery.isPending) && (
                    <div
                        aria-busy="true"
                        aria-label="Loading your copy groups"
                        className="flex flex-col gap-6"
                        role="status"
                    >
                        <CardSkeleton rows={3} />
                        <CardSkeleton rows={2} />
                    </div>
                )}
                {overview !== null && (
                    <>
                        {overview.groups.length === 0 ? (
                            <EmptyStatePanel
                                description="Create a group above, then add the accounts your copier trades together."
                                icon={Layers}
                                title="No copy groups yet"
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
        : `${candidate.label} (${candidate.stageLabel}, ${candidate.firmName})`;
}

function conflictExplanation(
    row: CopyGroupRow,
    candidate: CopyGroupMember | undefined,
): null | string {
    if (candidate === undefined) return null;
    const conflicts = stageConflictsOf(row, candidate.stage);
    if (conflicts.length === 0) return null;
    const named = conflicts
        .map((member) => {
            const state = memberStateLabel(member);
            return `${member.label} (${member.stageLabel}${state === null ? '' : `, ${state}`})`;
        })
        .join(', ');
    return `${candidate.label} is ${candidate.stageLabel}, but ${row.group.name} already has members in another stage: ${named}. Every member of a group must share one stage, inactive and archived members included. Remove those members first, or add ${candidate.label} to a group of ${candidate.stageLabel} accounts.`;
}

function CreateGroupForm({ isOutdated }: { readonly isOutdated: boolean }) {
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
                toast.success(`${variables.name} created`);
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
            aria-label="Create a copy group"
            className="flex flex-wrap items-end gap-3"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <Field className="w-auto min-w-64" data-invalid={error !== null}>
                <FieldLabel htmlFor={inputId}>Group name</FieldLabel>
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
                Create group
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
                toast.success(`${group.name} deleted`);
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );

    return (
        <ConfirmDialog
            confirmLabel="Delete group"
            description={
                <>
                    {memberCount === 0
                        ? 'It has no members. Nothing else is deleted.'
                        : `Its ${memberCount} ${memberCount === 1 ? 'member leaves' : 'members leave'} the group and stay as accounts. Nothing else is deleted.`}
                </>
            }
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
            title={<>Delete the copy group &ldquo;{group.name}&rdquo;?</>}
        >
            <Button
                aria-label={`Delete ${group.name}`}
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
                        accountLabel: candidate?.label ?? 'This account',
                        explanation: conflictExplanation(row, candidate),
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
            setChooseError(CHOOSE_ACCOUNT);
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
                            aria-label={`Rename ${group.name}`}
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
                    <>
                        {row.stageSummary}
                        {row.firmNames.length > 0 &&
                            `. Firms: ${row.firmNames.join(', ')}`}
                    </>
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
                        detail={`${row.stageSummary}. ${mixedStageAdvice(row)}`}
                        title="Mixed stages"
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
                        title={`${rejection.accountLabel} cannot join ${group.name}`}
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
                            info="They get no group sizing, but they still count when a new member's stage is checked."
                            infoTitle="Inactive or archived members"
                        >
                            Inactive or archived members.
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
                        aria-label={`Add an account to ${group.name}`}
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
                                Account to add to {group.name}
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
                                    <SelectValue placeholder="Choose an account">
                                        {candidateLabelOf(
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
                                            {candidateLabelOf(candidate)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Button
                            aria-label={`Add to ${group.name}`}
                            disabled={assign.isPending || isOutdated}
                            type="submit"
                            variant="outline"
                        >
                            Add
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
                                label: `Remove from ${groupName}`,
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
            {member.isArchived && <Badge>Archived</Badge>}
        </div>
    );
}

function mixedStageAdvice(row: CopyGroupRow): string {
    const rosters = stageRosterOf(row.members);
    const roster = rosters
        .map(
            ({ members, stageLabel }) =>
                `${stageLabel}: ${members.map((member) => member.label).join(', ')}`,
        )
        .join('. ');
    const stages = formatConjunctionList(
        rosters.map(({ stageLabel }) => stageLabel),
    );
    return `${roster}. Group sizing needs every active member in one stage. Decide which stage this group trades, take the other accounts off the copier now, then remove them from the group. Do not copy one size across stages: each stage has its own sizing rule, so one size copied across ${stages} accounts is wrong for at least one of them.`;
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
                    New name for {group.name}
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
                Save name
            </Button>
            <Button onClick={onClose} type="button" variant="ghost">
                Cancel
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
    readonly members: readonly CopyGroupMember[];
}) {
    const headingId = useId();
    return (
        <section aria-labelledby={headingId}>
            <ToolPanel title="Accounts not in a group" titleId={headingId}>
                {members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Every active account is in a group.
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
