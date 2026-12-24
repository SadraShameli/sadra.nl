export const ATMOSPHERE_FLOOR_PROPS = { 'data-atmosphere-floor': '' } as const;

export function atmosphereFloor(): number {
    return (
        document
            .querySelector('[data-atmosphere-floor]')
            ?.getBoundingClientRect().top ?? Infinity
    );
}
