export enum RecoveryTimeBench {
    Fast = 'fast',
    Moderate = 'moderate',
    Slow = 'slow',
}

export enum UnderwaterBench {
    Brief = 'brief',
    Moderate = 'moderate',
    Prolonged = 'prolonged',
}

export function recoveryTimeBench(days: number): RecoveryTimeBench {
    if (days < 3) return RecoveryTimeBench.Fast;
    return days < 10 ? RecoveryTimeBench.Moderate : RecoveryTimeBench.Slow;
}

export function underwaterBench(share: number): UnderwaterBench {
    if (share < 0.2) return UnderwaterBench.Brief;
    return share < 0.4 ? UnderwaterBench.Moderate : UnderwaterBench.Prolonged;
}
