import { cn } from '~/lib/utilities';

function Skeleton({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-ink/5 opacity-100 transition-opacity delay-150 duration-500 ease-out starting:opacity-0',
                className,
            )}
            data-slot="skeleton"
            {...properties}
        />
    );
}

function SkeletonText({
    className,
    ...properties
}: React.ComponentProps<'span'>) {
    return (
        <span
            aria-hidden
            className={cn(
                'inline-block h-[0.75em] w-24 max-w-full animate-pulse rounded-sm bg-ink/10 align-middle',
                className,
            )}
            data-slot="skeleton"
            {...properties}
        />
    );
}

export { Skeleton, SkeletonText };
