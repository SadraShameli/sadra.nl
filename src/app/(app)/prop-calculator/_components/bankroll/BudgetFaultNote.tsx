import { WarningNote } from '~/components/WarningNote';

export function BudgetFaultNote() {
    return (
        <WarningNote className="text-xs">
            Do not set a budget on these figures: they end an account when a fee
            does not fit the money left on that day, and evaluations take up
            funded places, so a budget earns less here than it would.
        </WarningNote>
    );
}
