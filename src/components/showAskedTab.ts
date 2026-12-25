export function showAskedTab(parameter: string): void {
    const tabs = document.currentScript?.previousElementSibling;
    const asked = new URLSearchParams(window.location.search).get(parameter);
    if (!tabs || asked === null) return;
    const triggers = [...tabs.querySelectorAll<HTMLElement>('[data-tab]')];
    const panels = [...tabs.querySelectorAll<HTMLElement>('[data-tab-panel]')];
    const chosen = triggers.find((tab) => tab.dataset.tab === asked);
    if (chosen === undefined || chosen.dataset.state === 'active') return;
    for (const tab of triggers) {
        tab.dataset.state = tab === chosen ? 'active' : 'inactive';
        tab.setAttribute('aria-selected', String(tab === chosen));
    }
    for (const panel of panels) {
        const isChosen = panel.dataset.tabPanel === asked;
        panel.dataset.state = isChosen ? 'active' : 'inactive';
        panel.hidden = !isChosen;
    }
    for (const action of document.querySelectorAll<HTMLElement>(
        '[data-default-tab-action]',
    ))
        action.style.visibility = 'hidden';
    const strip = chosen.closest('[data-slot="tabs-strip"]');
    if (strip !== null)
        strip.scrollLeft =
            chosen.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
}
