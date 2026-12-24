import { FirmId } from '~/lib/prop-calculator/core';

import { DUTCH_ALPHA_FUTURES_NOTES } from './alphafutures';
import { DUTCH_APEX_NOTES } from './apex';
import { DUTCH_E8_FUTURES_NOTES } from './e8futures';
import { DUTCH_E8_MARKETS_NOTES } from './e8markets';
import { DUTCH_FTMO_NOTES } from './ftmo';
import { DUTCH_FTMO_FUTURES_NOTES } from './ftmo-futures';
import { DUTCH_FUNDED_NEXT_NOTES } from './fundednext';
import { DUTCH_LUCID_NOTES } from './lucid';
import { DUTCH_MFFU_NOTES } from './mffu';
import { DUTCH_TOPSTEP_NOTES } from './topstep';
import { DUTCH_TPT_NOTES } from './tpt';
import { DUTCH_TRADEIFY_NOTES } from './tradeify';
import { DUTCH_VEST_NOTES } from './vest';

export const DUTCH_FIRM_NOTES: Readonly<Record<FirmId, readonly string[]>> = {
    [FirmId.AlphaFutures]: DUTCH_ALPHA_FUTURES_NOTES,
    [FirmId.Apex]: DUTCH_APEX_NOTES,
    [FirmId.E8Futures]: DUTCH_E8_FUTURES_NOTES,
    [FirmId.E8Markets]: DUTCH_E8_MARKETS_NOTES,
    [FirmId.Ftmo]: DUTCH_FTMO_NOTES,
    [FirmId.FtmoFutures]: DUTCH_FTMO_FUTURES_NOTES,
    [FirmId.FundedNext]: DUTCH_FUNDED_NEXT_NOTES,
    [FirmId.Lucid]: DUTCH_LUCID_NOTES,
    [FirmId.Mffu]: DUTCH_MFFU_NOTES,
    [FirmId.TopStep]: DUTCH_TOPSTEP_NOTES,
    [FirmId.Tpt]: DUTCH_TPT_NOTES,
    [FirmId.Tradeify]: DUTCH_TRADEIFY_NOTES,
    [FirmId.Vest]: DUTCH_VEST_NOTES,
};
