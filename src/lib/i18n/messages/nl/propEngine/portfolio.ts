import { type propEnginePortfolioMessages } from '~/lib/i18n/messages/en/propEngine/portfolio';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEnginePortfolioMessages: Translated<
    typeof propEnginePortfolioMessages
> = {
    assumptions: {
        bothPhases: '{evaluation} in de evaluatie en {funded} in funded',
        replayed:
            'Gaat uit van de resultaten en het aantal trades van je nagespeelde trades, {risk}, over {days} handelsdagen.',
        rewardRisk: 'een reward:risk van {ratio}',
        risk: '{risk} risico per trade',
        roomRisk: 'een risico dat de resterende ruimte volgt',
        simulated:
            'Gaat uit van een winstpercentage van {winrate}, {rewardRisk}, {risk}, hoogstens {trades}, over {days} handelsdagen.',
        thenRisk: '{first}, daarna {second}',
        tradesPerDay:
            '{count, plural, one {# trade per dag} other {# trades per dag}}',
    },
    buyingPolicy: {
        liveTransfer:
            'Elke uitbetaalde payout heeft een kans van {hazard} om het account live te zetten, waarmee het hier eindigt; geld van een live account telt niet mee.',
        ownLimit:
            'Koopbeleid: open evaluaties en funded accounts blijven samen binnen {limit}, de capaciteit die je hebt ingesteld. Een aankoop vraagt de evaluatiekosten plus de activatiekosten van elke open evaluatie, uit je beschikbare geld en binnen je budgetten.',
        planLimit:
            'Koopbeleid: er is geen capaciteit ingesteld, dus open evaluaties en funded accounts blijven samen binnen {limit}, het aantal funded accounts dat het plan toestaat. Een aankoop vraagt de evaluatiekosten plus de activatiekosten van elke open evaluatie, uit je beschikbare geld en binnen je budgetten.',
    },
    purchaseOutlook: {
        atRisk: '{budget} per maand dekt de {needed} voor de evaluatie en activatie binnen {days} dagen niet, dus een geslaagde evaluatie gaat verloren tenzij de termijn doorloopt in de volgende maand.',
        limit: {
            bankroll: 'de bankroll van {available}',
            'monthly-budget': '{available} per maand',
            'round-budget': 'het rondebudget van {available}',
        },
        nothing: {
            activation:
                'Er wordt niets gekocht: {limit} dekt de activatie van {needed} niet, dus een geslaagde evaluatie kan nooit worden geactiveerd.',
            evaluation:
                'Er wordt niets gekocht: {limit} dekt de evaluatie van {needed} niet.',
            'evaluation-and-activation':
                'Er wordt niets gekocht: {limit} dekt de {needed} voor de evaluatie en activatie niet.',
        },
    },
    waitingLimit: {
        activation:
            'Een geslaagd account dat niet binnen {sessions} sessies na het slagen wordt geactiveerd, de activatietermijn van de firm, gaat verloren met de kosten.',
        'at-least':
            'Een geslaagd account kan minstens {days} dagen wachten, volgens het voorbeeld van de firm. De firm noemt geen limiet, dus het telt na die {sessions} sessies als verloren, met de kosten.',
        idle: 'Een geslaagd account dat {sessions} sessies wacht op een plek of het geld voor de activatie, de inactiviteitslimiet van de firm, gaat verloren met de kosten.',
        kept: 'Bij deze firm mag je een geslaagd account bewaren, dus het wacht zonder limiet op een plek of het geld voor de activatie.',
        none: 'De firm vermeldt geen activatietermijn en geen inactiviteitslimiet, dus een geslaagd account blijft wachten op een plek of het geld voor de activatie.',
    },
};
