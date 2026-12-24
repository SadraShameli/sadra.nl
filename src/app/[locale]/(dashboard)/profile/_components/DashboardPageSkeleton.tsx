import { Skeleton } from '~/components/ui/skeleton';

const ROWS = 6;

export function DashboardPageSkeleton() {
    return (
        <div aria-busy="true" className="flex flex-col gap-3">
            <Skeleton className="h-8.5 w-64 rounded-full" />
            {Array.from({ length: ROWS }, (_, index) => (
                <Skeleton className="h-12 w-full rounded-xl" key={index} />
            ))}
        </div>
    );
}
