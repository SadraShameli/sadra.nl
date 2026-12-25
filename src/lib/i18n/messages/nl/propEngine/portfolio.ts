import { type propEnginePortfolioMessages } from '~/lib/i18n/messages/en/propEngine/portfolio';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEnginePortfolioMessages: Translated<
    typeof propEnginePortfolioMessages
> = {
    assumptions: {
        bothPhases: '{evaluation} in de eval en {funded} als je funded bent',
        replayed:
            'Gebruikt je eigen trades opnieuw, {risk}, {days} handelsdagen lang.',
        rewardRisk: 'een opbrengst/risico van {ratio}',
        risk: '{risk} risico per trade',
        roomRisk: 'een risico dat met je buffer meebeweegt',
        simulated:
            'Met een winstpercentage van {winrate}, {rewardRisk}, {risk} en hoogstens {trades}, {days} handelsdagen lang.',
        thenRisk: '{first}, daarna {second}',
        tradesPerDay:
            '{count, plural, one {# trade per dag} other {# trades per dag}}',
    },
    buyingPolicy: {
        liveTransfer:
            'Na elke payout is de kans om live te gaan {hazard}. Geld van live accounts telt niet mee.',
        ownLimit:
            'Je hebt hoogstens {limit} tegelijk, evals meegerekend, en koopt een nieuw account als je ook de activatie kunt betalen.',
        planLimit:
            'Je hebt hoogstens {limit} tegelijk, het meeste dat dit plan toestaat, en koopt een nieuw account als je ook de activatie kunt betalen.',
    },
    purchaseOutlook: {
        atRisk: '{budget} per maand is minder dan de {needed} voor een eval en de activatie binnen {days} dagen, dus je kunt een gehaalde eval kwijtraken.',
        limit: {
            bankroll: 'je bankroll van {available}',
            'monthly-budget': '{available} per maand',
            'round-budget': 'het budget van {available}',
        },
        nothing: {
            activation:
                'Er wordt niets gekocht: {limit} is minder dan de activatie van {needed}.',
            evaluation:
                'Er wordt niets gekocht: {limit} is minder dan de eval van {needed}.',
            'evaluation-and-activation':
                'Er wordt niets gekocht: {limit} is minder dan de {needed} voor de eval en de activatie.',
        },
    },
    waitingLimit: {
        activation:
            'Na het halen van de eval heb je {sessions} handelsdagen om het account te activeren.',
        'at-least':
            'Na het halen van de eval kun je minstens {days} dagen ({sessions} handelsdagen) wachten met de activatie.',
        idle: 'Na het halen van de eval verlies je het account als het {sessions} handelsdagen niet wordt gebruikt.',
        kept: 'Je kunt een gehaalde eval bewaren zolang je wilt.',
        none: 'De firm zegt niet hoelang je met de activatie kunt wachten.',
    },
};
