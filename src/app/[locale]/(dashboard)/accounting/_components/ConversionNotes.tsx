import { MissingValue } from '~/components/MissingValue';
import { ConversionNote } from '~/lib/accounting/core/money';
import { useText } from '~/lib/i18n/useText';

export function ConversionNotes({
    notes,
}: {
    readonly notes: readonly string[];
}) {
    const text = useText('accounting.labels.conversion');
    const summary = ConversionNote.summarize(text, notes);
    if (summary.descriptions.length === 0) return <MissingValue />;
    return (
        <span className="flex flex-col gap-0.5 text-xs">
            {summary.descriptions.map((description) => (
                <span key={description}>{description}</span>
            ))}
            {summary.feeEur === 0 ? null : (
                <span className="text-ink-muted">
                    {text.t('fee', {
                        amount: text.format.euros(summary.feeEur),
                    })}
                </span>
            )}
        </span>
    );
}
