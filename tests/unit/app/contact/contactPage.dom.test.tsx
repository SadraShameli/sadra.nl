import { TRPCClientError } from '@trpc/client';
import { act, Activity, type ReactNode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type ContactInput } from '~/lib/schemas/contact';
import { siteContent } from '~/lib/site/content';

import {
    clickButton,
    inputNamed,
    render,
    settle,
    submitForm,
    typeInto,
    unmountAll,
} from '../auth/authScreen';

const sendMessage = vi.hoisted(() =>
    vi.fn<(input: ContactInput) => Promise<{ ok: boolean }>>(),
);

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', () => ({
    useTRPC: () => ({
        contact: {
            send: {
                mutationOptions: (options: object) => ({
                    ...options,
                    mutationFn: sendMessage,
                }),
            },
        },
    }),
}));

const { QueryClient, QueryClientProvider } =
    await import('@tanstack/react-query');
const { default: ContactPage } =
    await import('~/app/[locale]/(app)/contact/page');
const { NavigationBlockerProvider } =
    await import('~/components/NavigationBlocker');

const MESSAGE = {
    email: 'nina@example.com',
    message: 'I have a question about the drawdown rules.',
    name: 'Nina de Vries',
};

function isUnloadHeld(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    dispatchEvent(event);
    return event.defaultPrevented;
}

function letter() {
    return document.querySelector<HTMLElement>('.object');
}

function letterText(): string {
    return [...document.querySelectorAll('.object text')]
        .map((line) => line.textContent)
        .join(' ');
}

function messageField(): HTMLTextAreaElement {
    const field = document.querySelector('textarea[name="message"]');
    if (!(field instanceof HTMLTextAreaElement)) {
        throw new TypeError('no message field');
    }
    return field;
}

function notice(): null | string | undefined {
    return document.querySelector('[data-slot="alert"][role="alert"]')
        ?.textContent;
}

async function openPage(): Promise<void> {
    await render(<Site>{await ContactPage()}</Site>);
}

function refusedWith(code: string, message: string) {
    return TRPCClientError.from({
        error: { code: -32_000, data: { code }, message },
    } as never);
}

async function sendValidMessage(): Promise<void> {
    await typeInto('name', MESSAGE.name);
    await typeInto('email', MESSAGE.email);
    await writeMessage(MESSAGE.message);
    await submitForm();
    await act(settle);
}

function Site({ children }: { readonly children: ReactNode }) {
    const [client] = useState(() => new QueryClient());
    const [isAway, setIsAway] = useState(false);
    return (
        <QueryClientProvider client={client}>
            <button onClick={() => setIsAway(!isAway)} type="button">
                Travel
            </button>
            <NavigationBlockerProvider>
                <Activity mode={isAway ? 'hidden' : 'visible'}>
                    {children}
                </Activity>
            </NavigationBlockerProvider>
        </QueryClientProvider>
    );
}

async function writeMessage(value: string): Promise<void> {
    const field = messageField();
    await act(async () => {
        Reflect.set(HTMLTextAreaElement.prototype, 'value', value, field);
        field.dispatchEvent(new Event('input', { bubbles: true }));
        await settle();
    });
}

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    sendMessage.mockReset().mockResolvedValue({ ok: true });
});

afterEach(async () => {
    await unmountAll();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('contact page', () => {
    it('links to the public profiles only, never to a phone number', async () => {
        await openPage();
        const links = [...document.querySelectorAll('a')].map(
            (link) => link.href,
        );
        expect(links).toEqual(siteContent.socialLinks.map(({ url }) => url));
        expect(siteContent.socialLinks.map(({ title }) => title)).toEqual([
            'Instagram',
            'YouTube',
        ]);
        expect(document.body.getHTML()).not.toContain('wa.me');
    });

    it('writes the message on the letter while the visitor types', async () => {
        await openPage();
        expect(letterText()).toBe('');
        await writeMessage('Hi Sadra, how are you?');
        expect(letterText()).toBe('Hi Sadra, how are you?');
    });

    it('focuses the first invalid field, ties its error to it and shakes the letter', async () => {
        const animate = vi.spyOn(Element.prototype, 'animate');
        await openPage();
        await typeInto('name', MESSAGE.name);
        await submitForm();
        const email = inputNamed('email');
        expect(document.activeElement).toBe(email);
        for (const field of [email, messageField()]) {
            expect(field.getAttribute('aria-invalid')).toBe('true');
            const error = document.querySelector(
                `#${CSS.escape(field.getAttribute('aria-describedby') ?? '')}`,
            );
            expect(error?.getAttribute('role')).toBe('alert');
            expect(error?.textContent).not.toBe('');
        }
        expect(animate).toHaveBeenCalledOnce();
        expect(sendMessage).not.toHaveBeenCalled();
    });

    it('shows that it is sending and sends only once', async () => {
        const answer = Promise.withResolvers<{ ok: boolean }>();
        sendMessage.mockReturnValue(answer.promise);
        await openPage();
        await sendValidMessage();
        const button = document.querySelector('button[type="submit"]');
        expect(button?.textContent).toBe('Sending…');
        expect(button?.getAttribute('aria-disabled')).toBe('true');
        await submitForm();
        expect(sendMessage).toHaveBeenCalledOnce();
        expect(sendMessage.mock.calls[0]?.[0]).toEqual({
            ...MESSAGE,
            honeypot: '',
        });
        await act(async () => {
            answer.resolve({ ok: true });
            await settle();
        });
        expect(document.querySelector('h1')?.textContent).toBe('Message sent.');
    });

    it.each([
        [
            'a limit',
            refusedWith(
                'TOO_MANY_REQUESTS',
                'Too many messages. Try again later.',
            ),
            'Too many messages. Try again later.',
        ],
        [
            'a server fault',
            refusedWith('BAD_REQUEST', '[{"code":"custom"}]'),
            'Could not send your message right now.',
        ],
        [
            'a lost connection',
            new TypeError('Failed to fetch'),
            'Could not send your message right now.',
        ],
    ])('explains %s on the card and keeps the text', async (_, error, text) => {
        sendMessage.mockRejectedValue(error);
        await openPage();
        await sendValidMessage();
        expect(notice()).toBe(text);
        expect(inputNamed('name').value).toBe(MESSAGE.name);
        expect(inputNamed('email').value).toBe(MESSAGE.email);
        expect(messageField().value).toBe(MESSAGE.message);
        expect(letter()?.dataset.state).toBe('open');
    });

    it('seals the same letter, keeps the text in it and moves focus to the title', async () => {
        await openPage();
        const written = letter();
        await sendValidMessage();
        expect(letter()).toBe(written);
        expect(written?.dataset.state).toBe('sealed');
        expect(letterText()).not.toBe('');
        const title = document.querySelector('h1');
        expect(title?.textContent).toBe('Message sent.');
        expect(document.activeElement).toBe(title);
        expect(document.body.textContent).toContain("Thanks, I'll reply soon.");
        expect(document.querySelector('form')).toBeNull();
    });

    it('starts another message with the name and email kept', async () => {
        await openPage();
        await sendValidMessage();
        expect(isUnloadHeld()).toBe(false);
        await clickButton(/Write another message/);
        await act(settle);
        expect(isUnloadHeld()).toBe(false);
        expect(inputNamed('name').value).toBe(MESSAGE.name);
        expect(inputNamed('email').value).toBe(MESSAGE.email);
        expect(messageField().value).toBe('');
        expect(document.activeElement).toBe(messageField());
        expect(letter()?.dataset.state).toBe('open');
        await writeMessage('One more thing');
        expect(isUnloadHeld()).toBe(true);
    });

    it('keeps a draft but not the sent screen after a visit to another page', async () => {
        await openPage();
        await writeMessage(MESSAGE.message);
        await clickButton(/Travel/);
        await clickButton(/Travel/);
        expect(messageField().value).toBe(MESSAGE.message);
        await sendValidMessage();
        expect(document.querySelector('h1')?.textContent).toBe('Message sent.');
        await clickButton(/Travel/);
        await clickButton(/Travel/);
        expect(document.querySelector('h1')?.textContent).toBe('Get in touch.');
        expect(messageField().value).toBe('');
        expect(inputNamed('name').value).toBe(MESSAGE.name);
    });

    it('has one h1, unique ids and a form that never puts the message in the url', async () => {
        await openPage();
        expect(document.querySelectorAll('h1')).toHaveLength(1);
        const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(document.querySelector('form')?.method).toBe('post');
    });
});
