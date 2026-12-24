import { type propOverviewLiveProximityMessages } from '~/lib/i18n/messages/en/propOverview/liveProximity';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewLiveProximityMessages: Translated<
    typeof propOverviewLiveProximityMessages
> = {
    accountsLabel: 'Payouts richting een live-trigger per account',
    allTime: 'hele periode',
    disclosure:
        'De afstand tot live komt alleen uit een trigger die een bron van de firm bevestigt. Bij een firm waarvan de triggers niet zijn geverifieerd of elkaar tegenspreken staat niet geverifieerd, nooit een getal. Uitbetaalde payouts zijn het hoogste van het aantal uitbetaalde payouts in het kasboek en het aantal opgenomen payouts op de laatste snapshot, hetzelfde aantal dat de meldingen gebruiken, en aangevraagde payouts worden erbij opgeteld, dus een payout die is aangevraagd maar nog niet uitbetaald verlaagt het aantal resterende payouts al. Een aantal dat niet kan worden gelezen, bijvoorbeeld door een ongeldige payoutdatum, staat als niet gecontroleerd, nooit als nul. Een aantal over de hele firm omvat elk account dat je bij de firm hebt en begint na je laatste overgang naar live. Accounts van anderen in een huishouden worden niet gevolgd.',
    firmsLabel: 'Payouts richting een live-trigger voor de hele firm',
    firmTrigger: 'Trigger voor de hele firm',
    noAccount: 'Geen open funded account om te meten',
    noSource: 'Geen bevestigde bron',
    notChecked: 'Niet gecontroleerd',
    noTrigger: 'Geen live-trigger om naar af te tellen',
    paidPayouts: 'Uitbetaalde payouts',
    paidSince: 'Uitbetaalde payouts sindsdien',
    perAccountTrigger: 'Trigger per account',
    quoteSource: '"{quote}" {url}, gecontroleerd op {date}',
    since: 'Sinds',
    singleDay:
        '{amount} winst op één dag {effect, select, automatic {zet het account automatisch live} other {kan het account live zetten, wat de firm niet automatisch toepast}}{excess, select, forfeited {; het meerdere vervalt} other {}}',
    singleDayLabel: 'Live-triggers op één dag',
    sourceChecked: '{url}, gecontroleerd op {date}',
    unmeasured:
        '{plan} heeft een geverifieerde trigger op het payouttotaal van {amount} die deze kaart niet meet.',
    unmodeled: {
        ledgerOnly:
            '{count, plural, one {{count, number} funded kasboekaccount heeft geen gemodelleerd plan, dus de afstand tot live wordt} other {{count, number} funded kasboekaccounts hebben geen gemodelleerd plan, dus hun afstand tot live wordt}} niet gemeten.',
        unresolved:
            '{count, plural, one {{count, number} funded account heeft een plan dat niet meer is gemodelleerd, dus de afstand tot live wordt} other {{count, number} funded accounts hebben plannen die niet meer zijn gemodelleerd, dus hun afstand tot live wordt}} niet gemeten.',
    },
    unverifiedTriggers:
        '{count, plural, one {{count, number} funded account zit bij een firm waarvan de live-triggers niet zijn geverifieerd, dus de} other {{count, number} funded accounts zitten bij firms waarvan de live-triggers niet zijn geverifieerd, dus hun}} afstand tot live wordt niet getoond.',
};
