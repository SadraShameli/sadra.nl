const MARGIN_SIGN = ' ± ';

export function EstimateText({ text }: { readonly text: string }) {
    const [amount, ...margin] = text.split(MARGIN_SIGN);
    return (
        <span>
            <span className="whitespace-nowrap">{amount}</span>
            {margin.length > 0 && (
                <span className="text-ink-muted">
                    {' '}
                    <span className="whitespace-nowrap">
                        ± {margin.join(MARGIN_SIGN)}
                    </span>
                </span>
            )}
        </span>
    );
}
