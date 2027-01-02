export function roundedDown(value: number, fractionDigits: number): number {
    const steps = 10 ** fractionDigits;
    const nearest = Math.round(value * steps);
    return (nearest / steps <= value ? nearest : nearest - 1) / steps;
}
