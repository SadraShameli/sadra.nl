import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import {
    ToolSection,
    useSectionComputing,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolSection';
import { FirmId } from '~/lib/prop-calculator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

import { hasComputingIndicator } from './computingIndicator';

describe('ToolSection', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function renderedSection(): HTMLElement {
        const section = container.querySelector('section');
        if (section === null) throw new Error('no section rendered');
        return section;
    }

    it.each([ToolSectionId.TailRisk, `rules-${FirmId.Apex}` as const])(
        'renders section %s with its id, section class, scroll margin and a labelling h2',
        (id) => {
            act(() => {
                root.render(
                    <ToolSection id={id} title="Section title">
                        <p>body</p>
                    </ToolSection>,
                );
            });
            const section = renderedSection();
            const heading = section.querySelector(':scope > h2');
            expect(section.id).toBe(id);
            expect(
                section.classList.contains(
                    `app-prop-calculator__section-${id}`,
                ),
            ).toBe(true);
            expect(section.classList.contains(HEADER_SCROLL_MARGIN)).toBe(true);
            expect(heading?.id).toBe(`${id}-heading`);
            expect(heading?.textContent).toBe('Section title');
            expect(heading?.classList.contains('sr-only')).toBe(false);
            expect(section.getAttribute('aria-labelledby')).toBe(heading?.id);
            expect(section.querySelector(':scope > p')?.textContent).toBe(
                'body',
            );
        },
    );

    it('hides the h2 visually but keeps it as the label when srOnlyHeading is set', () => {
        act(() => {
            root.render(
                <ToolSection
                    id={ToolSectionId.Simulator}
                    srOnlyHeading
                    title="Hidden"
                >
                    <p>body</p>
                </ToolSection>,
            );
        });
        const section = renderedSection();
        const heading = section.querySelector(':scope > h2');
        expect(heading?.classList.contains('sr-only')).toBe(true);
        expect(section.getAttribute('aria-labelledby')).toBe(heading?.id);
    });

    it('puts the info icon beside the h2 and keeps the h2 as the section label', () => {
        act(() => {
            root.render(
                <ToolSection
                    id={ToolSectionId.TailRisk}
                    info="What tail risk means"
                    title="Tail risk"
                >
                    <p>body</p>
                </ToolSection>,
            );
        });
        const section = renderedSection();
        const heading = section.querySelector('h2');
        const button = section.querySelector('button');
        expect(heading?.textContent).toBe('Tail risk');
        expect(section.getAttribute('aria-labelledby')).toBe(heading?.id);
        expect(button?.getAttribute('aria-label')).toBe('About Tail risk');
        expect(heading?.parentElement).toBe(button?.parentElement);
        expect(section.querySelectorAll('h2, h3')).toHaveLength(1);
    });

    it('renders a panel section with its title as the panel h2, the only heading, labelling the section', () => {
        act(() => {
            root.render(
                <ToolSection
                    description="One short line"
                    id={ToolSectionId.TailRisk}
                    info="What tail risk means"
                    isPanel
                    title="Tail risk"
                >
                    <p>body</p>
                </ToolSection>,
            );
        });
        const section = renderedSection();
        const headings = [...section.querySelectorAll('h1, h2, h3, h4')];
        expect(headings.map((heading) => heading.tagName)).toEqual(['H2']);
        const [heading] = headings;
        expect(heading?.textContent).toBe('Tail risk');
        expect(heading?.id).toBe(`${ToolSectionId.TailRisk}-heading`);
        expect(section.getAttribute('aria-labelledby')).toBe(heading?.id);
        expect(section.id).toBe(ToolSectionId.TailRisk);
        expect(section.querySelector('[data-slot="card"]')).not.toBeNull();
        expect(
            section.querySelector(':scope [data-slot="card"] p:not([class])')
                ?.textContent,
        ).toBe('body');
        expect(section.textContent).toContain('One short line');
        expect(
            section.querySelector('button')?.getAttribute('aria-label'),
        ).toBe('About Tail risk');
    });

    it('appends a caller className to the section classes', () => {
        act(() => {
            root.render(
                <ToolSection
                    className="extra-class"
                    id={ToolSectionId.Charts}
                    title="Charts"
                >
                    <p>body</p>
                </ToolSection>,
            );
        });
        const section = renderedSection();
        expect(section.classList.contains('extra-class')).toBe(true);
        expect(
            section.classList.contains('app-prop-calculator__section-charts'),
        ).toBe(true);
    });

    it.each([true, false])(
        'shows the panel computing indicator exactly while its content reports computing (%s)',
        (isComputing) => {
            act(() => {
                root.render(
                    <ToolSection
                        id={ToolSectionId.FirmComparison}
                        isPanel
                        title="Firm comparison"
                    >
                        <ComputingProbe isComputing={isComputing} />
                    </ToolSection>,
                );
            });
            const section = renderedSection();
            expect(hasComputingIndicator(section)).toBe(isComputing);
            expect(section.querySelector('[aria-busy="true"]') !== null).toBe(
                isComputing,
            );
        },
    );

    it('clears the computing indicator when the reporting content unmounts', () => {
        act(() => {
            root.render(
                <ToolSection
                    id={ToolSectionId.FirmComparison}
                    isPanel
                    title="Firm comparison"
                >
                    <ComputingProbe isComputing />
                </ToolSection>,
            );
        });
        act(() => {
            root.render(
                <ToolSection
                    id={ToolSectionId.FirmComparison}
                    isPanel
                    title="Firm comparison"
                >
                    <p>done</p>
                </ToolSection>,
            );
        });
        expect(hasComputingIndicator(renderedSection())).toBe(false);
    });
});

function ComputingProbe({ isComputing }: { readonly isComputing: boolean }) {
    useSectionComputing(isComputing);
    return <p>probe</p>;
}
