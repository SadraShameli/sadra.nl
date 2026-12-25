import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';

const english = messagesIn(Locale.English);
const dutch = messagesIn(Locale.Dutch);

describe('the texts beside the figures of the tools', () => {
    it('counts the first payout in trading days, like the simulation', () => {
        const key = 'firstPayout';
        expect(english.propToolPages.kpi[key]).toContain('trading day');
        expect(dutch.propToolPages.kpi[key]).toContain('handelsdag');
    });

    it('says the return per year is what is left after fees', () => {
        const key = 'annualizedRoiCaption';
        expect(english.propTools.strategyAnalysis[key]).toContain('after fees');
        expect(dutch.propTools.strategyAnalysis[key]).toContain('na kosten');
    });

    it('says a low Ulcer index is better and names the depth of the drawdowns', () => {
        expect(english.propToolPages.panel.riskReturn).toContain(
            'Ulcer index: there lower is better',
        );
        expect(dutch.propToolPages.panel.riskReturn).toContain(
            'Ulcer-index: daar is lager beter',
        );
        const { bench } = english.propTools.strategyAnalysis;
        expect([bench.lowPain, bench.highPain]).toEqual([
            'Shallow drawdowns',
            'Deep drawdowns',
        ]);
        const { bench: dutchBench } = dutch.propTools.strategyAnalysis;
        expect([dutchBench.lowPain, dutchBench.highPain]).toEqual([
            'Ondiepe drawdowns',
            'Diepe drawdowns',
        ]);
    });

    it('counts the worst streak itself among the 95%', () => {
        const key = 'worstStreakCaption';
        expect(english.propTools.resilience[key]).toContain(
            'this long or shorter',
        );
        expect(dutch.propTools.resilience[key]).toContain('zo lang of korter');
    });

    it('names the tools that do not use the shared inputs', () => {
        expect(english.propTools.inputsSummary.editDescription).toContain(
            'except the payout planner and Position size',
        );
        expect(dutch.propTools.inputsSummary.editDescription).toContain(
            'behalve de payoutplanner en Positiegrootte',
        );
    });

    it('says what a day without a trade does in every plan', () => {
        expect(english.propTools.inputs.idleDayInfo).toContain(
            'everything takes longer',
        );
        expect(dutch.propTools.inputs.idleDayInfo).toContain(
            'alles duurt langer',
        );
        expect(english.propToolPages.value.notCounted).toContain(
            'days without a trade',
        );
        expect(dutch.propToolPages.value.notCounted).toContain(
            'dagen zonder trade',
        );
    });
});
