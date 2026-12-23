import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { MessagesScope } from '~/components/MessagesScope';
import { errorText } from '~/lib/i18n/ErrorText';
import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import { sectionCatalog, sharedCatalog } from '~/lib/i18n/messageScope';
import { useErrorText } from '~/lib/i18n/useText';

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

it('sends a section only its own texts and errors', () => {
    const section = sectionCatalog(dutch, ['site']);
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
                <MessagesScope messages={sectionCatalog(dutch, ['site'])}>
                    <Probe />
                </MessagesScope>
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
