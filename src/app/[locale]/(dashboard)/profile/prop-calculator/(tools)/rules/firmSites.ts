import { FirmId } from '~/lib/prop-calculator';

const FIRM_SITES: Readonly<Record<FirmId, string>> = {
    [FirmId.AlphaFutures]: 'https://alpha-futures.com',
    [FirmId.Apex]: 'https://apextraderfunding.com',
    [FirmId.E8Futures]: 'https://e8futures.com',
    [FirmId.E8Markets]: 'https://e8markets.com',
    [FirmId.Ftmo]: 'https://ftmo.com',
    [FirmId.FtmoFutures]: 'https://ftmo.com',
    [FirmId.FundedNext]: 'https://fundednext.com',
    [FirmId.Lucid]: 'https://lucidtrading.com',
    [FirmId.Mffu]: 'https://myfundedfutures.com',
    [FirmId.TopStep]: 'https://www.topstep.com',
    [FirmId.Tpt]: 'https://takeprofittrader.com',
    [FirmId.Tradeify]: 'https://tradeify.co',
    [FirmId.Vest]: 'https://vestmarkets.com',
};

export function firmSite(firmId: FirmId): string {
    return FIRM_SITES[firmId];
}
