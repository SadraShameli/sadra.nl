import { type ReactNode } from 'react';

import { Card, CardContent } from '~/components/ui/card';

export function BrowserCard({
    children,
    connections,
}: {
    readonly children: ReactNode;
    readonly connections?: ReactNode;
}) {
    return (
        <Card className="min-w-0">
            <CardContent className="flex flex-col gap-4">
                {connections !== undefined && (
                    <p className="m-0 flex flex-wrap gap-x-4 text-sm text-ink-muted">
                        {connections}
                    </p>
                )}
                {children}
            </CardContent>
        </Card>
    );
}
