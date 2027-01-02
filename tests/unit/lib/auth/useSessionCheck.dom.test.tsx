import { act, Activity } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ContentOwnerMark } from '~/lib/auth/ContentOwnerMark';
import { pageOwner } from '~/lib/auth/pageOwner';
import { tellRefusedLogin } from '~/lib/auth/refusedLogin';
import { useSessionCheck } from '~/lib/auth/useSessionCheck';

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));

vi.mock('~/lib/auth/client', () => ({ authClient: { getSession } }));

const OWN = { data: { user: { id: 'user-1' } }, error: null };
const SOMEBODY_ELSE = { data: { user: { id: 'user-2' } }, error: null };
const ENDED = { data: null, error: null };
const UNREACHABLE = { data: null, error: { status: 503 } };
const SLOW_MS = 150;
const LAST_PERSON_KEY = 'auth.lastPerson.v1';
const LAST_TOOL_QUERY_KEY = 'propCalc.lastToolQuery.v1';

function PublicPage({ userId }: { readonly userId: null | string }) {
    useSessionCheck({ refreshAt: null, userId });
    return null;
}

function PrivatePage({
    refreshAt = null,
    userId = 'user-1',
}: {
    readonly refreshAt?: null | number;
    readonly userId?: null | string;
}) {
    useSessionCheck({ refreshAt, userId }, { isPrivate: true });
    return null;
}

const answerAfter = (answer: object, ms: number) =>
    getSession.mockImplementation(
        () =>
            new Promise((resolve) => {
                setTimeout(() => resolve(answer), ms);
            }),
    );
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const isCovered = () => document.body.style.visibility === 'hidden';

describe('the session check of a private page', () => {
    let root: Root;
    const reload = vi.fn();
    const replace = vi.fn();

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers();
        vi.spyOn(window.location, 'reload').mockImplementation(reload);
        vi.spyOn(window.location, 'replace').mockImplementation(replace);
        window.history.replaceState(null, '', '/profile?firm=apex#top');
        getSession.mockReset();
        reload.mockReset();
        replace.mockReset();
        await import('~/lib/auth/client');
        root = createRoot(document.createElement('div'));
        act(() => root.render(<PrivatePage />));
    });

    afterEach(() => {
        act(() => root.unmount());
        window.dispatchEvent(new Event('beforeunload'));
        document.body.removeAttribute('style');
        window.history.replaceState(null, '', '/');
        localStorage.clear();
        sessionStorage.clear();
        vi.useRealTimers();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('asks once when the window and the tab come back together', async () => {
        answerAfter(OWN, SLOW_MS);
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new Event('focus'));
        await pass(SLOW_MS);
        expect(getSession).toHaveBeenCalledOnce();
        expect(reload).not.toHaveBeenCalled();
    });

    it('names the owner of the page only while the page is shown', () => {
        expect(pageOwner()).toBe('user-1');
        act(() => root.render(<PublicPage userId={null} />));
        expect(pageOwner()).toBeUndefined();
    });

    it('never asks by itself', async () => {
        await pass(60 * 60 * 1000);
        expect(getSession).not.toHaveBeenCalled();
    });

    it('asks again when the page is shown again', async () => {
        const show = (mode: 'hidden' | 'visible') =>
            act(() =>
                root.render(
                    <Activity mode={mode}>
                        <PrivatePage />
                    </Activity>,
                ),
            );
        show('visible');
        show('hidden');
        expect(getSession).not.toHaveBeenCalled();
        answerAfter(ENDED, SLOW_MS);
        show('visible');
        await pass(110);
        expect(isCovered()).toBe(true);
        await pass(SLOW_MS);
        expect(reload).toHaveBeenCalledOnce();
    });

    it('asks nothing when the login of an open page was extended', async () => {
        act(() =>
            root.render(
                <PrivatePage refreshAt={Date.now() + 60 * 60 * 1000} />,
            ),
        );
        await pass(SLOW_MS);
        expect(getSession).not.toHaveBeenCalled();
    });

    it('covers an earlier page only while the answer is late', async () => {
        answerAfter(OWN, SLOW_MS);
        window.dispatchEvent(new PopStateEvent('popstate'));
        await pass(90);
        expect(isCovered()).toBe(false);
        await pass(20);
        expect(isCovered()).toBe(true);
        await pass(SLOW_MS);
        expect(isCovered()).toBe(false);
        expect(reload).not.toHaveBeenCalled();
    });

    it('shows the page again when no answer ever comes, and asks anew', async () => {
        getSession.mockImplementation(() => new Promise(vi.fn()));
        window.dispatchEvent(new PopStateEvent('popstate'));
        await pass(SLOW_MS);
        expect(isCovered()).toBe(true);
        await pass(5000);
        expect(isCovered()).toBe(false);
        window.dispatchEvent(new Event('focus'));
        await pass(0);
        expect(getSession).toHaveBeenCalledTimes(2);
    });

    it('shows the page again when the question itself fails', async () => {
        getSession.mockRejectedValue(new TypeError('Failed to fetch'));
        window.dispatchEvent(new PopStateEvent('popstate'));
        await pass(2 * SLOW_MS);
        expect(isCovered()).toBe(false);
        expect(reload).not.toHaveBeenCalled();
    });

    it('lets a visitor of a public page keep what they typed', async () => {
        act(() => root.render(<PublicPage userId={null} />));
        const ask = vi.fn();
        window.addEventListener('beforeunload', ask, { once: true });
        answerAfter(OWN, SLOW_MS);
        document.dispatchEvent(new Event('visibilitychange'));
        await pass(SLOW_MS);
        expect(reload).toHaveBeenCalledOnce();
        expect(isCovered()).toBe(false);
        window.dispatchEvent(new Event('beforeunload'));
        expect(ask).toHaveBeenCalledOnce();
        document.dispatchEvent(new Event('visibilitychange'));
        await pass(SLOW_MS);
        expect(reload).toHaveBeenCalledOnce();
    });

    it.each([
        ['leaves', 1, <PublicPage key="public" userId="user-1" />],
        ['stays', 0, <PrivatePage key="private" />],
    ])(
        '%s when the answer comes after the page was left',
        async (_name, reloads, page) => {
            act(() => root.render(page));
            answerAfter(ENDED, SLOW_MS);
            window.dispatchEvent(new PopStateEvent('popstate'));
            await pass(0);
            act(() => root.render(null));
            await pass(SLOW_MS);
            expect(reload).toHaveBeenCalledTimes(reloads);
            expect(isCovered()).toBe(false);
        },
    );

    it('shows the page again when the server cannot be reached', async () => {
        answerAfter(UNREACHABLE, SLOW_MS);
        window.dispatchEvent(new PopStateEvent('popstate'));
        await pass(2 * SLOW_MS);
        expect(isCovered()).toBe(false);
        expect(reload).not.toHaveBeenCalled();
    });

    it.each(['focus', 'popstate'])(
        'stays covered and leaves once the session has ended (%s)',
        async (event) => {
            answerAfter(ENDED, 10);
            window.dispatchEvent(new Event(event));
            await pass(20);
            expect(reload).toHaveBeenCalledOnce();
            expect(isCovered()).toBe(true);
        },
    );

    it('does not cover the page of a person who only comes back', async () => {
        answerAfter(OWN, 3 * SLOW_MS);
        window.dispatchEvent(new Event('focus'));
        await pass(2 * SLOW_MS);
        expect(isCovered()).toBe(false);
        await pass(2 * SLOW_MS);
        expect(reload).not.toHaveBeenCalled();
    });

    it.each([
        ['somebody else', 'user-2', SOMEBODY_ELSE, replace],
        ['nobody', '', ENDED, reload],
    ])(
        'covers at once on return when another tab last saw %s',
        async (_name, person, answer, leave) => {
            localStorage.setItem(LAST_PERSON_KEY, person);
            answerAfter(answer, SLOW_MS);
            document.dispatchEvent(new Event('visibilitychange'));
            expect(isCovered()).toBe(true);
            await pass(2 * SLOW_MS);
            expect(leave).toHaveBeenCalledOnce();
            expect(isCovered()).toBe(true);
        },
    );

    it('shows the page again when the other tab was wrong', async () => {
        localStorage.setItem(LAST_PERSON_KEY, 'user-2');
        answerAfter(OWN, SLOW_MS);
        window.dispatchEvent(new Event('focus'));
        expect(isCovered()).toBe(true);
        await pass(2 * SLOW_MS);
        expect(isCovered()).toBe(false);
        expect(localStorage.getItem(LAST_PERSON_KEY)).toBe('user-1');
    });

    it('covers a page beside the one where somebody else logs in', async () => {
        answerAfter(SOMEBODY_ELSE, SLOW_MS);
        localStorage.setItem(LAST_PERSON_KEY, 'user-2');
        window.dispatchEvent(
            new StorageEvent('storage', { key: LAST_PERSON_KEY }),
        );
        expect(isCovered()).toBe(true);
        await pass(2 * SLOW_MS);
        expect(replace).toHaveBeenCalledExactlyOnceWith('/profile');
    });

    it('covers contents of somebody else before asking anything', () => {
        act(() =>
            root.render(
                <>
                    <PrivatePage />
                    <ContentOwnerMark userId="user-1" />
                </>,
            ),
        );
        expect(isCovered()).toBe(false);
        act(() =>
            root.render(
                <>
                    <PrivatePage />
                    <ContentOwnerMark userId="user-2" />
                </>,
            ),
        );
        expect(isCovered()).toBe(true);
        expect(replace).toHaveBeenCalledExactlyOnceWith('/profile');
        expect(getSession).not.toHaveBeenCalled();
    });

    it('keeps to the person the page was first drawn for', () => {
        act(() => root.render(<PrivatePage userId="user-2" />));
        expect(isCovered()).toBe(true);
        expect(replace).toHaveBeenCalledExactlyOnceWith('/profile');
        expect(pageOwner()).toBe('user-1');
    });

    it('leaves nothing of the last calculator input behind', async () => {
        localStorage.setItem(LAST_TOOL_QUERY_KEY, 'firm=apex');
        answerAfter(SOMEBODY_ELSE, 10);
        window.dispatchEvent(new Event('focus'));
        await pass(20);
        expect(localStorage.getItem(LAST_TOOL_QUERY_KEY)).toBeNull();
    });

    describe('while another tab last saw somebody else', () => {
        beforeEach(() => localStorage.setItem(LAST_PERSON_KEY, 'user-2'));

        it.each([
            ['fails', () => Promise.resolve(UNREACHABLE)],
            ['never comes', () => new Promise(vi.fn())],
        ])('stays covered if the answer %s, and asks anew', async (_, ask) => {
            getSession.mockImplementation(ask);
            window.dispatchEvent(new Event('focus'));
            await pass(5500);
            expect(isCovered()).toBe(true);
            answerAfter(OWN, 10);
            await pass(5500);
            expect(isCovered()).toBe(false);
            expect(reload).not.toHaveBeenCalled();
            expect(replace).not.toHaveBeenCalled();
        });

        it('asks at once when the connection is back', async () => {
            getSession.mockResolvedValue(UNREACHABLE);
            window.dispatchEvent(new Event('focus'));
            await pass(100);
            expect(isCovered()).toBe(true);
            answerAfter(OWN, 10);
            window.dispatchEvent(new Event('online'));
            await pass(100);
            expect(isCovered()).toBe(false);
        });

        it('covers a page again that a refusal found uncovered', async () => {
            getSession.mockResolvedValue(UNREACHABLE);
            tellRefusedLogin();
            await pass(100);
            expect(isCovered()).toBe(true);
        });
    });

    it('checks once more after a refusal during a check', async () => {
        answerAfter(OWN, SLOW_MS);
        window.dispatchEvent(new Event('focus'));
        tellRefusedLogin();
        await pass(SLOW_MS - 10);
        expect(getSession).toHaveBeenCalledOnce();
        answerAfter(ENDED, SLOW_MS);
        await pass(3 * SLOW_MS);
        expect(getSession).toHaveBeenCalledTimes(2);
        expect(reload).toHaveBeenCalledOnce();
    });

    it('asks a visitor who stayed again once the person changes', async () => {
        act(() => root.render(<PublicPage key="visitor" userId={null} />));
        const returnAs = async (answer: object) => {
            answerAfter(answer, 10);
            document.dispatchEvent(new Event('visibilitychange'));
            await pass(100);
        };
        await returnAs(OWN);
        await returnAs(OWN);
        expect(reload).toHaveBeenCalledOnce();
        await returnAs(SOMEBODY_ELSE);
        expect(reload).toHaveBeenCalledTimes(2);
        await returnAs(ENDED);
        await returnAs(SOMEBODY_ELSE);
        expect(reload).toHaveBeenCalledTimes(3);
    });
});
