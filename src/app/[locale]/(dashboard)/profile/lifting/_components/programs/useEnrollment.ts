'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { USER_PROGRAM_STATUS } from '~/lib/lifting/types';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

export type Enrollment =
    RouterOutputs['lifting']['program']['listMine']['enrollments'][number];

export type Program = RouterOutputs['lifting']['program']['get'];

export function enrollmentIn(
    enrollments: readonly Enrollment[],
    programId: string,
): Enrollment | undefined {
    const inProgram = enrollments.filter(
        (enrollment) => enrollment.programId === programId,
    );
    return (
        inProgram.find(({ status }) => status === USER_PROGRAM_STATUS.ACTIVE) ??
        inProgram.find(({ status }) => status === USER_PROGRAM_STATUS.PAUSED) ??
        inProgram[0]
    );
}

export function useEnrollment(programId: string) {
    const api = useTRPC();
    const mine = useQuery(api.lifting.program.listMine.queryOptions());
    return {
        enrollment: enrollmentIn(mine.data?.enrollments ?? [], programId),
        mine,
    };
}

export function useProgramActions() {
    type ProgramToast =
        | 'programs.advanced'
        | 'programs.completed'
        | 'programs.deleted'
        | 'programs.enrolledToast'
        | 'programs.maxes.saved'
        | 'programs.paused'
        | 'programs.resumed'
        | 'programs.unenrolled';
    const t = useTranslations('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const reload = () =>
        queryClient.invalidateQueries(
            api.lifting.program.listMine.pathFilter(),
        );
    const reportSuccess = (key: ProgramToast) => async () => {
        toast.success(t(key));
        await reload();
    };
    return {
        advance: useMutation(
            api.lifting.program.advance.mutationOptions({
                onError: reportFailure,
                onSuccess: ({ status }) =>
                    reportSuccess(
                        status === USER_PROGRAM_STATUS.COMPLETED
                            ? 'programs.completed'
                            : 'programs.advanced',
                    )(),
            }),
        ),
        enroll: useMutation(
            api.lifting.program.enroll.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.enrolledToast'),
            }),
        ),
        pause: useMutation(
            api.lifting.program.updateEnrollment.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.paused'),
            }),
        ),
        remove: useMutation(
            api.lifting.program.deleteCustom.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.deleted'),
            }),
        ),
        resume: useMutation(
            api.lifting.program.updateEnrollment.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.resumed'),
            }),
        ),
        saveMaxes: useMutation(
            api.lifting.program.updateEnrollment.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.maxes.saved'),
            }),
        ),
        unenroll: useMutation(
            api.lifting.program.unenroll.mutationOptions({
                onError: reportFailure,
                onSuccess: reportSuccess('programs.unenrolled'),
            }),
        ),
    };
}

function reportFailure(error: { readonly message: string }): void {
    toast.error(error.message);
}
