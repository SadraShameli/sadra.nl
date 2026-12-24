import { FirmId } from '~/lib/prop-calculator/core/FirmId';
import { PlanAvailability } from '~/lib/prop-calculator/core/PlanAvailability';
import {
    botConductOf,
    ConductVerdict,
} from '~/lib/prop-calculator/firms/BotConduct';

import { farmRiskKey, FarmRiskKind } from './FarmPolicy';
import { type FarmPlan } from './FarmSimulation';

export interface FarmConduct {
    readonly notes: readonly string[];
    readonly verdict: ConductVerdict;
}

const SEVERITY: readonly ConductVerdict[] = [
    ConductVerdict.Allowed,
    ConductVerdict.Unclear,
    ConductVerdict.NotRead,
    ConductVerdict.Forbidden,
];

export function farmConductOf(plans: readonly FarmPlan[]): FarmConduct {
    const firms = new Set(plans.map(({ plan }) => plan.id.firm));
    const notes = new Set<string>();
    let verdict = ConductVerdict.Allowed;
    const raise = (next: ConductVerdict, note: string): void => {
        if (next === ConductVerdict.Allowed) return;
        notes.add(note);
        if (SEVERITY.indexOf(next) > SEVERITY.indexOf(verdict)) verdict = next;
    };
    for (const { evalsPerFreePlace, evaluation, funded, plan } of plans) {
        const conduct = botConductOf(plan);
        const { firm } = plan.id;
        const isRoomSized = [evaluation, funded].some(
            ({ risk }) => risk.kind === FarmRiskKind.Room,
        );
        const isAloneAtTradeify =
            firm === FirmId.Tradeify && firms.size === 1 && !isRoomSized;
        if (!isAloneAtTradeify) {
            raise(
                isRoomSized ? conduct.roomSized : conduct.evenRisk,
                `${firm}: ${conduct.note}`,
            );
        }
        const isRiskChanged =
            farmRiskKey(evaluation.risk) !== farmRiskKey(funded.risk);
        if (isRiskChanged && firm === FirmId.FtmoFutures) {
            raise(
                ConductVerdict.Unclear,
                `${firm}: a different risk in the evaluation than when funded is named among the forbidden practices`,
            );
        }
        if (isRiskChanged && firm === FirmId.Ftmo) {
            raise(
                ConductVerdict.Forbidden,
                `${firm}: substantially larger positions than in your other trades are banned over all your accounts, so an evaluation and a funded account need the same risk`,
            );
        }
        if (conduct.bansAccountRolling && funded.giveUpBelowRoom > 0) {
            raise(
                ConductVerdict.Forbidden,
                `${firm}: giving funded accounts up on purpose is account rolling, which the firm bans`,
            );
        }
        if (conduct.bansAccountRolling && evalsPerFreePlace > 1) {
            raise(
                ConductVerdict.Forbidden,
                `${firm}: more than one evaluation for a funded place counts as account rolling, which the firm bans`,
            );
        }
        if (plan.availability === PlanAvailability.SaleUnconfirmed) {
            notes.add(`${plan.label}: sale not confirmed`);
        }
    }
    return { notes: [...notes], verdict };
}
