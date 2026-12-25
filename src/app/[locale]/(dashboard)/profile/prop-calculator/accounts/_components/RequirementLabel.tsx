export function RequirementLabel({
    label,
    requirement,
}: {
    readonly label: string;
    readonly requirement?: string;
}) {
    return (
        <span>
            {label}
            {requirement === undefined ? null : (
                <>
                    {' '}
                    <span className="text-xs font-normal whitespace-nowrap text-muted-foreground">
                        ({requirement})
                    </span>
                </>
            )}
        </span>
    );
}
