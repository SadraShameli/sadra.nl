import { z } from 'zod';

import {
    type AccountValueColumns,
    ExpectedPayoutsKind,
    NextPayoutKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import {
    accountFromStateModelSchema,
    expectedPayoutsReadySchema,
    nextPayoutViewSchema,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountFigures';
import {
    isMissingFigure,
    isPendingFigure,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';

import {
    type AccountFromStateModel,
    AccountFromStateViewKind,
} from './accountFromStateModel';
import {
    type NextPayoutCardModel,
    type OverviewModel,
    OverviewSectionStatus,
} from './overviewModel';

export interface LastOverview {
    readonly accounts: Readonly<Record<string, LastAccount>>;
    readonly texts: Readonly<Record<string, string>>;
}

interface LastAccount {
    readonly expectedPayouts: Extract<
        AccountValueColumns['expectedPayouts'],
        { kind: ExpectedPayoutsKind.Ready }
    >;
    readonly nextPayout: AccountValueColumns['nextPayout'];
    readonly view: AccountFromStateModel | null;
}

const accountEntrySchema = z.object({
    expectedPayouts: expectedPayoutsReadySchema,
    nextPayout: nextPayoutViewSchema,
    view: accountFromStateModelSchema.nullable(),
});

export const lastOverviewSchema: z.ZodType<LastOverview> = z.object({
    accounts: z.record(z.string(), accountEntrySchema),
    texts: z.record(z.string(), z.string()),
});

const FIGURES_WITH_OWN_AMOUNTS: ReadonlySet<string> = new Set([
    'realizedMinusModeled',
]);

type Columns = ReadonlyMap<string, AccountValueColumns>;

type ShownParts = Pick<OverviewModel, 'evSources' | 'projection'> & {
    readonly ledger: unknown;
};

export function finishedOverviewOf(
    model: OverviewModel,
    columns: Columns,
    waiting: OverviewModel,
): LastOverview {
    const views = viewsOf(model);
    return {
        accounts: Object.fromEntries(
            columns
                .entries()
                .flatMap(([id, { expectedPayouts, nextPayout }]) =>
                    expectedPayouts.kind === ExpectedPayoutsKind.Ready
                        ? [
                              [
                                  id,
                                  {
                                      expectedPayouts,
                                      nextPayout,
                                      view: views.get(id) ?? null,
                                  },
                              ],
                          ]
                        : [],
                ),
        ),
        texts: textsAt(
            shownPartsOf(model),
            pendingPathsOf(shownPartsOf(waiting)),
        ),
    };
}

export function isOverviewRunning(model: OverviewModel): boolean {
    return (
        pendingPathsOf(shownPartsOf(model)).size > 0 ||
        (model.nextPayout.kind === OverviewSectionStatus.Ready &&
            model.nextPayout.model.rows.some(
                ({ view }) => view.kind === AccountFromStateViewKind.Pending,
            ))
    );
}

export function withLastColumns(
    columns: Columns,
    last: LastOverview | null,
): Columns {
    if (last === null) return columns;
    return new Map(
        columns.entries().map(([id, current]) => {
            const known = last.accounts[id];
            return [
                id,
                known === undefined
                    ? current
                    : {
                          ...current,
                          expectedPayouts:
                              current.expectedPayouts.kind ===
                              ExpectedPayoutsKind.Pending
                                  ? known.expectedPayouts
                                  : current.expectedPayouts,
                          nextPayout:
                              current.nextPayout.kind === NextPayoutKind.Pending
                                  ? known.nextPayout
                                  : current.nextPayout,
                      },
            ];
        }),
    );
}

export function withLastOverview(
    model: OverviewModel,
    last: LastOverview | null,
): OverviewModel {
    if (last === null) return model;
    return {
        ...model,
        evSources: filled(model.evSources, 'evSources', last.texts),
        ledger: filled(model.ledger, 'ledger', last.texts),
        nextPayout:
            model.nextPayout.kind === OverviewSectionStatus.Ready
                ? {
                      ...model.nextPayout,
                      model: withLastViews(model.nextPayout.model, last),
                  }
                : model.nextPayout,
        projection: filled(model.projection, 'projection', last.texts),
    };
}

function eachText(
    parts: ShownParts,
    read: (text: string, path: string) => void,
): void {
    for (const [name, part] of Object.entries(parts)) {
        mapTexts(part, name, (text, path) => {
            read(text, path);
            return text;
        });
    }
}

function filled<Value>(
    value: Value,
    path: string,
    texts: LastOverview['texts'],
): Value {
    return mapTexts(value, path, (text, at) =>
        isPendingFigure(text) && isKept(at) ? (texts[at] ?? text) : text,
    ) as Value;
}

function isKept(path: string): boolean {
    return !FIGURES_WITH_OWN_AMOUNTS.has(path.slice(path.lastIndexOf('/') + 1));
}

function mapTexts(
    value: unknown,
    path: string,
    write: (text: string, path: string) => string,
): unknown {
    if (typeof value === 'string') return write(value, path);
    if (Array.isArray(value)) {
        if (value.every((item) => typeof item === 'number')) return value;
        return value.map((item: unknown, index) =>
            mapTexts(item, `${path}/${partOf(item, index)}`, write),
        );
    }
    if (value === null || typeof value !== 'object') return value;
    return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
            key,
            mapTexts(item, `${path}/${key}`, write),
        ]),
    );
}

function partOf(item: unknown, index: number): string {
    if (typeof item === 'object' && item !== null) {
        if ('key' in item && typeof item.key === 'string') return item.key;
        if ('kind' in item && typeof item.kind === 'string') return item.kind;
    }
    return String(index);
}

function pendingPathsOf(parts: ShownParts): ReadonlySet<string> {
    const paths = new Set<string>();
    eachText(parts, (text, path) => {
        if (isPendingFigure(text)) paths.add(path);
    });
    return paths;
}

function shownPartsOf({
    evSources,
    ledger,
    projection,
}: OverviewModel): ShownParts {
    return { evSources, ledger, projection };
}

function textsAt(
    parts: ShownParts,
    paths: ReadonlySet<string>,
): Record<string, string> {
    const texts: Record<string, string> = {};
    eachText(parts, (text, path) => {
        if (paths.has(path) && isKept(path) && !isMissingFigure(text)) {
            texts[path] = text;
        }
    });
    return texts;
}

function viewsOf({ nextPayout }: OverviewModel) {
    return new Map(
        nextPayout.kind === OverviewSectionStatus.Ready
            ? nextPayout.model.rows.flatMap(({ accountId, view }) =>
                  view.kind === AccountFromStateViewKind.Ready
                      ? [[accountId, view.model] as const]
                      : [],
              )
            : [],
    );
}

function withLastViews(
    model: NextPayoutCardModel,
    last: LastOverview,
): NextPayoutCardModel {
    return {
        ...model,
        rows: model.rows.map((row) => {
            const view = last.accounts[row.accountId]?.view ?? null;
            return view !== null &&
                row.view.kind === AccountFromStateViewKind.Pending
                ? {
                      ...row,
                      view: {
                          kind: AccountFromStateViewKind.Ready,
                          model: view,
                      },
                  }
                : row;
        }),
    };
}
