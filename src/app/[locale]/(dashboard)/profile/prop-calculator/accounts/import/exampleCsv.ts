import { AccountStage, planNameOf } from '~/lib/prop-accounts';
import {
    REQUIRED_ACCOUNT_CSV_COLUMNS,
    REQUIRED_SNAPSHOT_CSV_COLUMNS,
} from '~/lib/prop-accounts/csv';
import { ALL_FIRMS } from '~/lib/prop-calculator';

const EXAMPLE_DATE = '2026-12-24';
const EXAMPLE_LABEL = 'Example account';
const EXAMPLE_PROFIT = 500;

const { firm, plan } = examplePlan();
const { accountSize } = plan.id;

export const EXAMPLE_ACCOUNT_CSV = csvOf(REQUIRED_ACCOUNT_CSV_COLUMNS, [
    EXAMPLE_LABEL,
    firm.displayName,
    planNameOf(plan.label),
    accountSize,
    AccountStage.Eval,
    EXAMPLE_DATE,
]);

export const EXAMPLE_SNAPSHOT_CSV = csvOf(REQUIRED_SNAPSHOT_CSV_COLUMNS, [
    EXAMPLE_LABEL,
    EXAMPLE_DATE,
    accountSize + EXAMPLE_PROFIT,
]);

function csvOf(
    header: readonly string[],
    row: readonly (number | string)[],
): string {
    const cells = row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`);
    return `${header.join(',')}\n${cells.join(',')}\n`;
}

function examplePlan() {
    const [example] = ALL_FIRMS.flatMap((candidate) =>
        candidate.plans
            .filter((offered) => !offered.isInstantFunded)
            .map((offered) => ({ firm: candidate, plan: offered })),
    );
    if (example === undefined) {
        throw new Error('No plan is known for the example import file');
    }
    return example;
}
