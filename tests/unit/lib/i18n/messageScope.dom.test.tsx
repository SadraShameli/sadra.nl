import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { ScopedMessages } from '~/components/ScopedMessages';
import { errorText } from '~/lib/i18n/ErrorText';
import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import { sharedCatalog } from '~/lib/i18n/messageScope';
import {
    type ScopedNamespace,
    sectionCatalog,
    sectionErrorGroups,
} from '~/lib/i18n/sectionCatalog';
import { useErrorText } from '~/lib/i18n/useText';
import { pickKeys } from '~/lib/utilities';

vi.unmock('~/components/ScopedMessages');

const dutch = messagesIn(Locale.Dutch);

const PICK_ONE = errorText('validation.pickOne');

const NAME_REQUIRED = errorText('contact.nameRequired');

function Probe() {
    const picker = useTranslations('common.languagePicker');
    const contact = useTranslations('site.contact');
    const readError = useErrorText();
    return (
        <p>
            {[
                picker('current', { language: 'x' }),
                contact('send'),
                readError(PICK_ONE),
                readError(NAME_REQUIRED),
            ].join('|')}
        </p>
    );
}

it('loads a section with only its own texts and errors', async () => {
    const section = await sectionCatalog(Locale.Dutch, ['site']);
    const { errors: sharedErrors } = sharedCatalog(dutch);
    expect(section).toEqual({
        errors: { contact: dutch.errors.contact },
        site: dutch.site,
    });
    expect(sharedErrors).toEqual({
        trpc: dutch.errors.trpc,
        validation: dutch.errors.validation,
    });
});

it.each(LOCALES)(
    'has a loader for every section and error group in %s',
    async (locale) => {
        const messages = messagesIn(locale);
        const {
            common: _common,
            email: _email,
            errors: _errors,
            navigation: _navigation,
            ...sections
        } = messages;
        const names = Object.keys(sections) as ScopedNamespace[];
        expect(await sectionCatalog(locale, names)).toEqual({
            ...sections,
            errors: pickKeys(messages.errors, sectionErrorGroups(names)),
        });
    },
);

it('loads a section again after a failed download', async () => {
    vi.useFakeTimers();
    vi.resetModules();
    const network = { isDown: false };
    vi.doMock('~/lib/i18n/messages/nl/errors/lifting', () => ({
        get dutchLiftingErrorMessages() {
            if (network.isDown) throw new Error('offline');
            return dutch.errors.lifting;
        },
    }));
    const { sectionCatalog: freshCatalog } =
        await import('~/lib/i18n/sectionCatalog');
    network.isDown = true;
    try {
        const failed = freshCatalog(Locale.Dutch, ['lifting']);
        await expect(failed).rejects.toThrow('offline');
        expect(freshCatalog(Locale.Dutch, ['lifting'])).toBe(failed);
        network.isDown = false;
        await vi.advanceTimersByTimeAsync(1000);
        const retried = freshCatalog(Locale.Dutch, ['lifting']);
        expect(retried).not.toBe(failed);
        await expect(retried).resolves.toMatchObject({
            lifting: dutch.lifting,
        });
    } finally {
        vi.doUnmock('~/lib/i18n/messages/nl/errors/lifting');
        vi.useRealTimers();
    }
});

it('adds the texts of a section to those of the page around it', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    const root = createRoot(container);
    await act(async () => {
        root.render(
            <NextIntlClientProvider
                locale={Locale.Dutch}
                messages={sharedCatalog(dutch)}
            >
                <ScopedMessages namespaces={['site']}>
                    <Probe />
                </ScopedMessages>
            </NextIntlClientProvider>,
        );
    });
    expect(container.textContent).toBe(
        [
            dutch.common.languagePicker.current.replace('{language}', 'x'),
            dutch.site.contact.send,
            dutch.errors.validation.pickOne,
            dutch.errors.contact.nameRequired,
        ].join('|'),
    );
    act(() => root.unmount());
    vi.unstubAllGlobals();
});
