import { LADDER_EVAL_PASS_FLOOR } from '~/lib/prop-calculator';

import { type LadderSearchRun } from './ladderSearchTypes';
import { type ToolsText } from './ToolsText';

export function describeUnscorableLadderRun(
    { format, t }: ToolsText,
    run: Pick<LadderSearchRun, 'laddersScored' | 'unscorableCount'>,
): null | string {
    const { laddersScored, unscorableCount } = run;
    if (unscorableCount === 0) return null;
    const floor = format.percent(LADDER_EVAL_PASS_FLOOR, 0);
    return unscorableCount >= laddersScored
        ? t('ladderLab.unscorableAll', {
              floor,
              scored: format.count(laddersScored),
          })
        : t('ladderLab.unscorableSome', {
              floor,
              scored: format.count(laddersScored),
              unscorable: format.count(unscorableCount),
          });
}
