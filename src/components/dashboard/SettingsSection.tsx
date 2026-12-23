import { type ReactNode } from 'react';

export function SettingsSection({
    children,
    description,
    title,
}: {
    readonly children: ReactNode;
    readonly description?: ReactNode;
    readonly title: ReactNode;
}) {
    return (
        <section className="grid gap-x-10 gap-y-4 border-t border-line pt-5.5 pb-7.5 md:grid-cols-[240px_minmax(0,1fr)]">
            <div className="min-w-0">
                <h2 className="m-0 type-dashboard-section text-ink">{title}</h2>
                {description !== undefined && (
                    <p className="m-0 mt-1 max-w-[42ch] type-dashboard-detail text-ink-muted">
                        {description}
                    </p>
                )}
            </div>
            <div className="min-w-0">{children}</div>
        </section>
    );
}
