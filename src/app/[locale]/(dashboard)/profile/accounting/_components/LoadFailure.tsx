import { LoadErrorNotice } from '~/components/LoadedContent';

import { useFailureText } from './useFailureText';

export function LoadFailure({
    noun,
    query: { error, refetch },
}: {
    readonly noun: string;
    readonly query: {
        readonly error: null | {
            readonly data?: unknown;
            readonly message: string;
        };
        readonly refetch: () => Promise<unknown>;
    };
}) {
    const failureText = useFailureText();
    const hasAnswer = error?.data !== undefined && error.data !== null;
    return (
        <div className="flex flex-col gap-2">
            <LoadErrorNotice noun={noun} onRetry={() => void refetch()} />
            {hasAnswer && (
                <p className="m-0 text-sm text-pretty text-ink-muted">
                    {failureText(error.message)}
                </p>
            )}
        </div>
    );
}
