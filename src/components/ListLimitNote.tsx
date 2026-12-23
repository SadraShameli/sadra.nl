import { cn } from '~/lib/utilities';

export function ListLimitNote({
    className,
    count,
    limit,
    noun,
}: {
    readonly className?: string;
    readonly count: number;
    readonly limit: number;
    readonly noun: string;
}) {
    if (count < limit) return null;
    return (
        <p className={cn('m-0 text-xs text-muted-foreground', className)}>
            Only the newest {limit} {noun} are listed.
        </p>
    );
}
