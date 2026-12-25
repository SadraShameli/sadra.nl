import { LogOut, Pause, Pencil, Play } from 'lucide-react';

import {
    deleteRowAction,
    linkRowAction,
    type RowAction,
    RowActionKind,
} from '~/components/RowActionsMenu';
import { type Translator } from '~/lib/i18n/Translator';
import { USER_PROGRAM_STATUS } from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';

import { type Enrollment, type useProgramActions } from './useEnrollment';

type ProgramActions = ReturnType<typeof useProgramActions>;

export function enrollmentActions(
    t: Translator<'lifting'>,
    { pause, resume, unenroll }: ProgramActions,
    { id, status }: Pick<Enrollment, 'id' | 'status'>,
    name: string,
): readonly RowAction[] {
    return [
        ...(status === USER_PROGRAM_STATUS.ACTIVE
            ? [
                  {
                      icon: Pause,
                      isDisabled: pause.isPending,
                      kind: RowActionKind.Select,
                      label: t('programs.pause'),
                      onSelect: () =>
                          pause.mutate({
                              id,
                              status: USER_PROGRAM_STATUS.PAUSED,
                          }),
                  } satisfies RowAction,
              ]
            : []),
        ...(status === USER_PROGRAM_STATUS.PAUSED
            ? [
                  {
                      icon: Play,
                      isDisabled: resume.isPending,
                      kind: RowActionKind.Select,
                      label: t('programs.resume'),
                      onSelect: () =>
                          resume.mutate({
                              id,
                              status: USER_PROGRAM_STATUS.ACTIVE,
                          }),
                  } satisfies RowAction,
              ]
            : []),
        {
            confirm: {
                confirmLabel: t('programs.unenroll'),
                description: t('programs.unenrollDescription'),
                title: t('programs.unenrollTitle', { name }),
            },
            icon: LogOut,
            isDestructive: true,
            kind: RowActionKind.Select,
            label: t('programs.unenroll'),
            onSelect: () => unenroll.mutate({ id }),
        },
    ];
}

export function ownProgramActions(
    t: Translator<'lifting'>,
    { remove }: ProgramActions,
    {
        id,
        name,
        slug,
    }: { readonly id: string; readonly name: string; readonly slug: string },
    editLabel: string,
): readonly RowAction[] {
    return [
        linkRowAction({
            href: routes.lifting.programEdit(slug),
            icon: Pencil,
            label: editLabel,
        }),
        deleteRowAction({
            description: t('programs.deleteDescription'),
            onDelete: () => remove.mutate({ id }),
            title: t('programs.deleteTitle', { name }),
        }),
    ];
}
