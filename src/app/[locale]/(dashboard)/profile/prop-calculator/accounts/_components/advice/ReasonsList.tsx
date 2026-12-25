import { type ReasonView } from './adviceViewModel';

export function ReasonsList({
    reasons,
}: {
    readonly reasons: readonly ReasonView[];
}) {
    return (
        <ul className="flex flex-col gap-1">
            {reasons.map((reason, index) => (
                <li key={`${reason.kind}-${String(index)}`}>{reason.text}</li>
            ))}
        </ul>
    );
}
