import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import { RankingSurface } from '~/lib/prop-calculator/advisor/actions/ObjectiveApplicability';
import { SizingObjective } from '~/lib/prop-calculator/advisor/SizingObjective';

const SIZING_OBJECTIVE_LABEL =
    englishMessages.propEngine.advisor.objective.label;

const LABEL_USERS = [
    'src/lib/prop-calculator/advisor/SizingObjective.ts',
    'src/lib/prop-calculator/advisor/policy/CopySplit.ts',
];

describe('SIZING_OBJECTIVE_LABEL (PT-63b)', () => {
    it('sits next to SizingObjective and names every objective once', () => {
        expect(SIZING_OBJECTIVE_LABEL).toStrictEqual({
            [SizingObjective.CycleCash]: 'Net per cycle',
            [SizingObjective.MonthlyNet]: 'Net per month',
            [SizingObjective.RuinFirst]: 'Survive first',
        });
        for (const label of Object.values(SIZING_OBJECTIVE_LABEL)) {
            expect(label).not.toContain('\u{2014}');
        }
    });
});

describe('the objective labels have one home (PT-63b)', () => {
    it.each(LABEL_USERS)('%s declares no label of its own', (file) => {
        const source = readFileSync(path.join(process.cwd(), file), 'utf8');
        for (const label of Object.values(SIZING_OBJECTIVE_LABEL)) {
            expect(source).not.toContain(`'${label}'`);
        }
    });
});

describe('RankingSurface members (PT-63b)', () => {
    it('names the risk tables and the copy split', () => {
        expect(RankingSurface.RiskTable).toBe('risk-table');
        expect(RankingSurface.CopySplit).toBe('copy-split');
    });
});
