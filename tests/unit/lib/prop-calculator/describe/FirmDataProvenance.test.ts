import { describe, expect, it } from 'vitest';

import { FirmId } from '~/lib/prop-calculator';
import { firmDataProvenance } from '~/lib/prop-calculator/describe';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function openItemTexts(firmId: FirmId): string[] {
    return firmDataProvenance(firmId).openItems.map((item) =>
        ENGINE_TEXT.t(`describe.firmOpenItem.${item}`),
    );
}

describe('firmDataProvenance: per-firm verification date and open items (PT-45, F-126)', () => {
    it('is exhaustive over every FirmId', () => {
        for (const firmId of Object.values(FirmId)) {
            const entry = firmDataProvenance(firmId);
            expect(entry).toBeDefined();
        }
    });

    it('gives every firm a verified-on date and a source citation, even when work is still open', () => {
        for (const firmId of Object.values(FirmId)) {
            const entry = firmDataProvenance(firmId);
            expect(entry.verifiedOn).toMatch(ISO_DATE);
            expect(entry.source.length).toBeGreaterThan(0);
            expect(Array.isArray(entry.openItems)).toBe(true);
        }
    });

    it('cites a path into the firm docs tree as its source, never a bare claim', () => {
        for (const firmId of Object.values(FirmId)) {
            const entry = firmDataProvenance(firmId);
            expect(entry.source).toMatch(/^\.claude\/prop-firms\//);
        }
    });

    it('lists E8Futures and TopStep as having open items rather than claiming full verification', () => {
        expect(
            firmDataProvenance(FirmId.E8Futures).openItems.length,
        ).toBeGreaterThan(0);
        expect(
            firmDataProvenance(FirmId.TopStep).openItems.length,
        ).toBeGreaterThan(0);
    });

    it('no longer carries the FTMO bulk adversarial-verifier item, which REMAINING.md records as done', () => {
        const items = openItemTexts(FirmId.FtmoFutures);
        expect(
            items.some((item) => item.includes('bulk adversarial-verifier')),
        ).toBe(false);
    });

    it('words every open item for a reader, without ticket numbers or file names', () => {
        for (const firmId of Object.values(FirmId)) {
            for (const item of openItemTexts(firmId)) {
                expect(item, firmId).toMatch(/\.$/u);
                expect(item, firmId).not.toMatch(
                    /\b[UN]-?\d+\b|\.md\b|audit|PLAN/u,
                );
            }
        }
    });

    it('keeps every open item non-empty and unique within its firm', () => {
        for (const firmId of Object.values(FirmId)) {
            const items = openItemTexts(firmId);
            for (const item of items) {
                expect(item.trim().length, firmId).toBeGreaterThan(0);
            }
            expect(new Set(items).size, firmId).toBe(items.length);
        }
    });

    it('returns the same entry object on repeated calls (no re-derivation per call)', () => {
        expect(firmDataProvenance(FirmId.Mffu)).toBe(
            firmDataProvenance(FirmId.Mffu),
        );
    });
});
