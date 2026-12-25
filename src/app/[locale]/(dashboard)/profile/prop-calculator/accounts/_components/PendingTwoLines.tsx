import { SkeletonText } from '~/components/ui/skeleton';

export function PendingTwoLines() {
    return (
        <>
            <div>
                <SkeletonText className="w-28" />
            </div>
            <div className="text-xs font-normal">
                <SkeletonText className="w-24" />
            </div>
        </>
    );
}
