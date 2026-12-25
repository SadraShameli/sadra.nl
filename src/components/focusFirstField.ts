const FIELDS_SELECTOR = '[data-slot="form-dialog-fields"]';
const FIELD_SELECTOR = [
    'input:not([type="hidden"]):not([tabindex="-1"]):enabled',
    'textarea:enabled',
    '[role="combobox"]:enabled',
    '[role="radio"]:enabled',
    '[contenteditable="true"]',
].join(', ');

const CHOICES_SELECTOR = '[role="radiogroup"]';
const CHOSEN_SELECTOR = '[role="radio"][aria-checked="true"]:enabled';

export function focusFirstField(event: Event): void {
    const { currentTarget } = event;
    if (!(currentTarget instanceof HTMLElement)) return;
    const field = currentTarget
        .querySelector(FIELDS_SELECTOR)
        ?.querySelector<HTMLElement>(FIELD_SELECTOR);
    if (!field) return;
    event.preventDefault();
    const chosen = field
        .closest(CHOICES_SELECTOR)
        ?.querySelector<HTMLElement>(CHOSEN_SELECTOR);
    (chosen ?? field).focus();
}
