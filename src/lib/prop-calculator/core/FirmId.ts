export enum FirmId {
    AlphaFutures = 'alphafutures',
    Apex = 'apex',
    E8Futures = 'e8futures',
    E8Markets = 'e8markets',
    Ftmo = 'ftmo',
    FtmoFutures = 'ftmo-futures',
    FundedNext = 'fundednext',
    Lucid = 'lucid',
    Mffu = 'mffu',
    TopStep = 'topstep',
    Tpt = 'tpt',
    Tradeify = 'tradeify',
    Vest = 'vest',
}

const CFD_FIRM_IDS: ReadonlySet<FirmId> = new Set([
    FirmId.E8Markets,
    FirmId.Ftmo,
]);

export const LISTED_FIRM_IDS: readonly FirmId[] = Object.values(FirmId).filter(
    (id) => !CFD_FIRM_IDS.has(id),
);

const FIRM_IDS = new Map<string, FirmId>(
    Object.values(FirmId).map((id) => [id, id]),
);

export function parseFirmId(value: string): FirmId | undefined {
    return FIRM_IDS.get(value);
}
