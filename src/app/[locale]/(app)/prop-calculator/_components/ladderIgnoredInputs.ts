import {
    LadderIgnoredInput,
    SIM_DEFAULTS,
    type SimInputs,
} from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

interface IgnoredInput {
    input: LadderIgnoredInput;
    setting: string;
}

type LadderIgnoredInputs = Pick<
    SimInputs,
    'idleDayProbability' | 'maxAttempts' | 'rebuyLagDays'
>;

export function describeLadderIgnoredInputs(
    toolsText: ToolsText,
    engineText: EngineText,
    inputs: LadderIgnoredInputs,
): null | string {
    const { format, t } = toolsText;
    const ignored = ignoredInputs(toolsText, inputs);
    if (ignored.length === 0) return null;
    return t('ladderLab.ignoredNote', {
        count: ignored.length,
        reasons: format.conjunctionList(
            ignored.map(({ input }) =>
                t('ladderLab.ignored.reason', {
                    reason: engineText.t(`core.ladderIgnoredInput.${input}`),
                }),
            ),
        ),
        settings: format.conjunctionList(ignored.map(({ setting }) => setting)),
    });
}

function ignoredInputs(
    { format, t }: ToolsText,
    {
        idleDayProbability = SIM_DEFAULTS.idleDayProbability,
        maxAttempts = SIM_DEFAULTS.maxAttempts,
        rebuyLagDays = SIM_DEFAULTS.rebuyLagDays,
    }: LadderIgnoredInputs,
): IgnoredInput[] {
    const ignored: IgnoredInput[] = [];
    if (idleDayProbability > SIM_DEFAULTS.idleDayProbability) {
        ignored.push({
            input: LadderIgnoredInput.IdleDays,
            setting: t('ladderLab.ignored.idleDays', {
                percent: format.percent(idleDayProbability, 0),
            }),
        });
    }
    if (maxAttempts > SIM_DEFAULTS.maxAttempts) {
        ignored.push({
            input: LadderIgnoredInput.MaxAttempts,
            setting: t('ladderLab.ignored.maxAttempts', {
                attempts: String(maxAttempts),
            }),
        });
    }
    if (rebuyLagDays > SIM_DEFAULTS.rebuyLagDays) {
        ignored.push({
            input: LadderIgnoredInput.RebuyLag,
            setting: t('ladderLab.ignored.rebuyLag', {
                days: format.exact(rebuyLagDays),
                lag: rebuyLagDays,
            }),
        });
    }
    return ignored;
}
