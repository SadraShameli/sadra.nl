import type { TimeWindow } from './types';

export interface WindowGroup {
    readonly key: string;
    readonly label: string;
    readonly planIds: readonly string[];
    readonly start: null | string;
}

interface NamedPlan {
    readonly id: string;
    readonly name: string;
}

export function windowGroupNames(
    groups: readonly WindowGroup[],
    plans: readonly NamedPlan[],
): ReadonlyMap<string, string> {
    const withPlan = (group: WindowGroup) => {
        const names = plans
            .filter(({ id }) => group.planIds.includes(id))
            .map(({ name }) => name);
        return names.length === 0
            ? group.label
            : `${group.label} (${names.join(', ')})`;
    };
    const withStart = (group: WindowGroup) =>
        group.start === null
            ? withPlan(group)
            : `${withPlan(group)}, ${group.start}`;
    return new Map(
        groups.map((group) => {
            const isSharedBy = (nameOf: (other: WindowGroup) => string) =>
                groups.some(
                    (other) =>
                        other.key !== group.key &&
                        nameOf(other) === nameOf(group),
                );
            if (!isSharedBy(({ label }) => label)) {
                return [group.key, group.label];
            }
            return [
                group.key,
                isSharedBy(withPlan) ? withStart(group) : withPlan(group),
            ];
        }),
    );
}

export function windowKeyOf({
    id,
    label,
    start,
}: Pick<TimeWindow, 'id' | 'label' | 'start'>): string {
    return [id, start, label].join(' ');
}
