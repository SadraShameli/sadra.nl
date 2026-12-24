import { type propOverviewOutcomesMessages } from '~/lib/i18n/messages/en/propOverview/outcomes';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewOutcomesMessages: Translated<
    typeof propOverviewOutcomesMessages
> = {
    fundedSurvival: 'Overleving in funded',
    instantFunded: 'Direct funded',
    ledgerOnly:
        '{count, plural, one {{count, number} kasboekaccount telt hier niet mee, omdat de engine het plan niet modelleert} other {{count, number} kasboekaccounts tellen hier niet mee, omdat de engine hun plannen niet modelleert}}.',
    modeled: {
        failed: 'Het gemodelleerde slagingspercentage en de overleving zijn niet beschikbaar: {error}',
        pending:
            'Het gemodelleerde slagingspercentage en de overleving wachten op de enginekaarten.',
        ready: 'Het gemodelleerde slagingspercentage en de overleving in funded komen van de engine volgens je gedocumenteerde beleid: verse start, {trials}, funded horizon van {days} handelsdagen.',
    },
    modeledSessions: 'Gemodelleerde sessies tot funded',
    modeledSurvival: 'Gemodelleerde overleving in funded',
    open: 'Nog open',
    openSurvivors:
        'De overleving in funded telt elk account dat funded werd; {count, plural, one {{count, number} dat nog open is telt als overlever, dus het percentage is een bovengrens tot het sluit} other {{count, number} die nog open zijn tellen als overlevers, dus het percentage is een bovengrens tot ze sluiten}}.',
    sessions: 'Sessies tot funded',
    survivalBasis:
        'De gemodelleerde overleving gaat over {days} handelsdagen, maar de gerealiseerde overleving heeft niet dezelfde horizon: die telt elk account dat funded werd, hoe oud ook, met open accounts als overlevers, dus een jong funded account trekt het cijfer omhoog.',
    survivalOver: '{rate} over {days} handelsdagen',
};
