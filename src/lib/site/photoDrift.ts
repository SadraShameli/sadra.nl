const LARGEST_DRIFT_PERCENT = 10;

export function photoDrift(center: number, viewWidth: number): number {
    const middle = viewWidth / 2;
    const offset = (center - middle) / middle;
    return Math.min(1, Math.max(-1, offset)) * -LARGEST_DRIFT_PERCENT;
}
