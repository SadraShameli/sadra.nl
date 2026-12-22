import { cn } from '~/lib/utilities';

export function HeroWatchPoster({
    isReplaced,
}: {
    readonly isReplaced: boolean;
}) {
    return (
        <div
            aria-hidden
            className={cn(
                'hero-watch-place hero-watch-poster pointer-events-none motion-reduce:hidden',
                isReplaced && 'hero-watch-poster--replaced',
            )}
        />
    );
}
