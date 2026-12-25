import { act, type ReactNode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    type MockInstance,
    vi,
} from 'vitest';

import {
    Candle,
    CodeLock,
    Compass,
    CutKey,
    Deed,
    Letter,
    LetterState,
    MemberCard,
    Padlock,
    PowerSwitch,
    Vault,
} from '~/components/objects';

const EVERY_OBJECT = [
    ['padlock', <Padlock key="padlock" />],
    ['member card', <MemberCard key="card" name="" />],
    ['open letter', <Letter key="open" state={LetterState.Open} />],
    ['sealed letter', <Letter key="sealed" state={LetterState.Sealed} />],
    ['broken letter', <Letter key="broken" state={LetterState.Broken} />],
    ['code lock', <CodeLock code="" key="code" />],
    ['key', <CutKey cuts={0} key="key" />],
    [
        'written letter',
        <Letter key="written" message="Hi Sadra" state={LetterState.Open} />,
    ],
    ['vault', <Vault key="vault" />],
    ['deed', <Deed key="deed" />],
    ['compass', <Compass key="compass" />],
    ['tripped switch', <PowerSwitch isPowered={false} key="tripped" />],
    ['closed switch', <PowerSwitch isPowered key="closed" />],
    ['snuffed candle', <Candle isPowered={false} key="snuffed" />],
    ['lit candle', <Candle isPowered key="lit" />],
] as const;

describe('the objects', () => {
    let container: HTMLDivElement;
    let root: Root;
    let animate: MockInstance<Element['animate']>;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        animate = vi.spyOn(Element.prototype, 'animate');
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    const render = (node: ReactNode) => act(() => root.render(node));

    const parts = (part: string) => [
        ...container.querySelectorAll<SVGElement>(
            `:scope [data-part="${CSS.escape(part)}"]`,
        ),
    ];

    const frame = () =>
        container.querySelector<HTMLElement>(':scope .object')?.dataset;

    const cutCount = () =>
        parts('cut').filter((cut) => cut.style.scale !== '1 1').length;

    const texts = () =>
        [...container.querySelectorAll(':scope text')].map(
            (text) => text.textContent,
        );

    it.each(EVERY_OBJECT)(
        'hides the %s from assistive technology and the tab order',
        (_, object) => {
            render(object);
            expect(
                container.firstElementChild?.getAttribute('aria-hidden'),
            ).toBe('true');
            expect(
                container
                    .querySelector(':scope svg')
                    ?.getAttribute('focusable'),
            ).toBe('false');
            expect(
                container.querySelector(':scope :is(a, button, [tabindex])'),
            ).toBeNull();
        },
    );

    it.each(EVERY_OBJECT)(
        'gives two instances of the %s their own ids',
        (_, object) => {
            render(
                <>
                    <div>{object}</div>
                    <div>{object}</div>
                </>,
            );
            const ids = [...container.querySelectorAll(':scope [id]')].map(
                (element) => element.id,
            );
            expect(new Set(ids).size).toBe(ids.length);
            for (const svg of container.querySelectorAll(':scope svg')) {
                const own = [...svg.querySelectorAll(':scope [id]')].map(
                    (element) => element.id,
                );
                const used = svg
                    .getHTML()
                    .matchAll(/url\(#([^)]+)\)/g)
                    .map(([, id]) => id)
                    .toArray();
                expect(used).not.toHaveLength(0);
                expect(own).toEqual(expect.arrayContaining(used));
            }
        },
    );

    it.each(EVERY_OBJECT)('shakes the %s once per refusal', (_, object) => {
        const refused = (refusals: number) => (
            <object.type {...(object.props as object)} refusals={refusals} />
        );
        render(refused(2));
        expect(animate).not.toHaveBeenCalled();
        render(refused(3));
        expect(animate).toHaveBeenCalledTimes(1);
        render(refused(3));
        render(refused(0));
        expect(animate).toHaveBeenCalledTimes(1);
        render(refused(1));
        expect(animate).toHaveBeenCalledTimes(2);
    });

    it.each([
        ...EVERY_OBJECT,
        [
            'card with a long name',
            <MemberCard key="long" name={'m'.repeat(90)} />,
        ],
        ['key with cuts', <CutKey cuts={5} key="cuts" />],
    ] as const)('hydrates the %s without changing it', (_, object) => {
        const onRecoverableError = vi.fn<() => void>();
        const host = document.createElement('div');
        host.innerHTML = renderToString(object);
        const served = host.getHTML();
        act(() => {
            root = hydrateRoot(host, object, { onRecoverableError });
        });
        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(host.getHTML()).toBe(served);
    });

    it('does not shake when reduced motion is preferred', () => {
        vi.spyOn(window, 'matchMedia').mockReturnValue({
            matches: true,
        } as MediaQueryList);
        render(<Padlock refusals={0} />);
        render(<Padlock refusals={1} />);
        expect(animate).not.toHaveBeenCalled();
    });

    it('turns the padlock ring 30 degrees per step and opens it', () => {
        render(<Padlock turns={4} />);
        expect(parts('ring')[0]?.style.rotate).toBe('120deg');
        expect(frame()?.open).toBe('false');
        render(<Padlock isOpen turns={4} />);
        expect(frame()?.open).toBe('true');
    });

    it.each(Object.values(LetterState))('shows the %s letter', (state) => {
        render(<Letter email="sadra@example.com" state={state} />);
        const isBroken = state === LetterState.Broken;
        expect(frame()?.state).toBe(state);
        expect(parts('seal')).toHaveLength(isBroken ? 0 : 1);
        expect(parts('seal-left')).toHaveLength(isBroken ? 1 : 0);
        expect(texts()).toEqual(['sadra@example.com']);
    });

    it('seals an open letter on the same elements', () => {
        render(<Letter state={LetterState.Open} />);
        const [page] = parts('page');
        render(<Letter state={LetterState.Sealed} />);
        expect(frame()?.state).toBe('sealed');
        expect(parts('page')[0]).toBe(page);
    });

    it('rolls each wheel to its digit and dims the ones without a digit', () => {
        render(<CodeLock code="30" />);
        const wheels = parts('wheel');
        expect(wheels.map((wheel) => wheel.style.translate)).toEqual([
            '0 -186px',
            ...Array.from({ length: 5 }, () => '0 0px'),
        ]);
        expect(wheels.map((wheel) => wheel.getAttribute('opacity'))).toEqual([
            '1',
            '1',
            ...Array.from({ length: 4 }, () => '0.35'),
        ]);
    });

    it('cuts one piece of the key per character', () => {
        for (const cuts of [0, 5, 12, 30]) {
            render(<CutKey cuts={cuts} />);
            expect(cutCount()).toBe(Math.min(cuts, 12));
        }
        render(<CutKey cuts={2} />);
        expect(cutCount()).toBe(2);
    });

    it('drops shavings only for cuts made after the first render', () => {
        render(<CutKey cuts={3} />);
        expect(parts('shaving')).toHaveLength(0);
        render(<CutKey cuts={4} />);
        expect(parts('shaving')).toHaveLength(4);
        render(<CutKey cuts={1} />);
        expect(parts('shaving')).toHaveLength(0);
        render(<CutKey cuts={2} />);
        expect(parts('shaving')).toHaveLength(4);
    });

    it('engraves the name live and cuts long ones', () => {
        render(<MemberCard name=" " />);
        expect(texts()).toEqual(['Your name']);
        render(<MemberCard name="Sadra" />);
        expect(texts()).toEqual(['Sadra']);
        const long = 'm'.repeat(90);
        render(<MemberCard name={long} />);
        for (const text of texts()) expect(text).toMatch(/^m{5,30}…$/);
        render(<Letter email={long} state={LetterState.Open} />);
        expect(texts()[0]).toMatch(/^m{5,30}…$/);
    });

    it('writes the end of the message on the letter instead of an address', () => {
        const message = Array.from({ length: 40 }, (_, index) => `n${index}`);
        render(<Letter message="" state={LetterState.Open} />);
        expect(texts()).toEqual([]);
        render(<Letter message="Hi Sadra" state={LetterState.Open} />);
        expect(texts()).toEqual(['Hi Sadra']);
        render(<Letter message={message.join(' ')} state={LetterState.Open} />);
        expect(texts()).toHaveLength(5);
        expect(message.join(' ').endsWith(texts().join(' '))).toBe(true);
    });

    it('turns the vault on hover while its scroll animation is active', () => {
        render(<Vault />);
        const running = (timeline: AnimationTimeline) =>
            ({ playState: 'running', timeline }) as Animation;
        const animations = vi.fn<() => Animation[]>();
        vi.stubGlobal('CSSTransition', vi.fn());
        const vault = container.querySelector(':scope .object');
        if (vault === null) throw new TypeError('no vault rendered');
        Object.assign(vault, { getAnimations: animations });
        const clock = {} as DocumentTimeline;
        Object.defineProperty(document, 'timeline', {
            configurable: true,
            value: clock,
        });
        const hover = () => {
            act(() => {
                vault.dispatchEvent(
                    new PointerEvent('pointerover', { bubbles: true }),
                );
            });
        };
        animations.mockReturnValue([running(clock)]);
        hover();
        expect(animate).not.toHaveBeenCalled();
        animations.mockReturnValue([running({} as AnimationTimeline)]);
        hover();
        expect(animate).toHaveBeenCalledOnce();
        Reflect.deleteProperty(document, 'timeline');
    });

    it.each([
        [true, ''],
        [false, '320'],
    ])(
        'follows the scroll itself only without scroll timelines: %s',
        (isSupported, expected) => {
            vi.stubGlobal('CSS', { ...CSS, supports: () => isSupported });
            render(<Vault />);
            vi.stubGlobal('scrollY', 320);
            window.dispatchEvent(new Event('scroll'));
            vi.stubGlobal('CSS', CSS);
            expect(
                container
                    .querySelector<SVGElement>(':scope [data-part="body"]')
                    ?.style.getPropertyValue('--object-scroll'),
            ).toBe(expected);
        },
    );
});
