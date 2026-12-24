import { type propOverviewGapMessages } from '~/lib/i18n/messages/en/propOverview/gap';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewGapMessages: Translated<
    typeof propOverviewGapMessages
> = {
    boardsFailed:
        'Het cushionbord en de payoutgereedheid konden niet worden berekend omdat het laden van je {sources} is mislukt.',
    concentrationFailed:
        'De winstconcentratie kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    evSourcesFailed:
        'Waar EV vandaan komt, kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    evSourcesStoredDate:
        'Waar EV vandaan komt, kon niet worden berekend: {error} Herstel de opgeslagen datum die bij de meldingen staat.',
    exposureFailed:
        'De blootstelling kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    fromStateFailed:
        'De cijfers vanaf de stand van je accounts konden niet worden berekend omdat het laden van je {sources} is mislukt.',
    fromStateStoredDate:
        'De cijfers vanaf de stand van je accounts konden niet worden berekend: {error} Herstel de opgeslagen datum die bij de meldingen staat.',
    ledgerFailed:
        'Uitgaven, payouts, netto en de kasboekkaarten worden niet getoond omdat het laden van je {sources} is mislukt.',
    ledgerStoredDate:
        'De kasboekkaarten konden niet worden berekend: {error} Herstel de opgeslagen datum die bij de meldingen staat.',
    projectionFailed:
        'De projectie vanaf een verse start kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    projectionStoredDate:
        'De projectie vanaf een verse start kon niet worden berekend: {error} Herstel de opgeslagen datum die bij de meldingen staat.',
    setupFailed:
        'De checklist voor je setup kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    setupStoredDate:
        'De checklist voor je setup kon niet worden berekend: {error} Herstel de opgeslagen datum die bij de meldingen staat.',
    violationsFailed:
        'Regelovertredingen konden niet worden getoond omdat het laden van je {sources} is mislukt.',
};
