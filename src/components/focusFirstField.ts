const FIELDS_SELECTOR = '[data-slot="form-dialog-fields"]';
const FIELD_SELECTOR = [
    'input:not([type="hidden"]):not([tabindex="-1"]):enabled',
    'textarea:enabled',
    '[role="combobox"]:enabled',
    '[role="radio"]:enabled',
    '[contenteditable="true"]',
].join(', ');

const VISIBLE_FOCUS: FocusOptions & { focusVisible: boolean } = {
    focusVisible: true,
};

export function focusFirstField(event: Event): void {
    const { currentTarget } = event;
    if (!(currentTarget instanceof HTMLElement)) return;
    const field = currentTarget
        .querySelector(FIELDS_SELECTOR)
        ?.querySelector<HTMLElement>(FIELD_SELECTOR);
    if (!field) return;
    event.preventDefault();
    field.focus(VISIBLE_FOCUS);
}
