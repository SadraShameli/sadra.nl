import { type propEngineOptimizeMessages } from '~/lib/i18n/messages/en/propEngine/optimize';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineOptimizeMessages: Translated<
    typeof propEngineOptimizeMessages
> = {
    candidateLabel: {
        flat: 'vast $\u{A0}{dollars}',
        flatPlaced: 'vast $\u{A0}{dollars} ({placement})',
        ladder: 'ladder {rungs}',
        ladderPlaced: 'ladder {rungs} ({placement})',
        percent: '{percent}% cushion',
        placementCapped:
            '{placement}, beperkt tot {capped} door de funded contractlimiet op het startniveau',
    },
    note: {
        belowOneContract:
            'onder het risico van één {symbol}-contract bij een stop van {stop} punten ({contractRisk})',
        collapsedFlats:
            'vast {amounts} plaatsen dezelfde {placement}, dus hun rijen zijn één beleid',
        flatsLeftOut:
            'vast {amounts} weggelaten: {reason}, en vast funded risico wordt naar beneden afgerond op hele contracten, nooit naar boven',
        ladderRungsBelowOneContract:
            '{amounts} {reason}, en rungs van een funded ladder worden naar beneden afgerond op hele contracten, nooit naar boven. Verhoog de rung, of gebruik een micro-instrument of een krappere stop.',
        placement:
            'rijen met vast bedrag, percentage en ladder worden geplaatst in hele {symbol}-contracten bij een stop van {stop} punten; een label met vast bedrag of ladder toont de plaatsing bij de funded contractlimiet op het startniveau (een plan met oplopende limieten kan later meer plaatsen), en de betaalbare ruimte kan die verder verkleinen',
    },
    rowHeader: {
        bustWhenFunded: 'verloren in funded',
        fundedPolicy: 'funded beleid',
        horizonCredit: 'horizoncredit',
        monthlyExCredit: 'per maand zonder credit',
        monthlyNet: 'netto per maand',
        perCycleNet: 'netto per cyclus',
        survivors: 'overlevers',
    },
    sortDescription: {
        cycle: 'gesorteerd op verwacht netto per cyclus voor ALLEEN deze run (evallimiet van {evalDays} dagen + funded horizon van {fundedDays} dagen, zonder aanname dat je dit eindeloos herhaalt)',
        monthly:
            'gesorteerd op structureel verwacht netto per maand voor {slots}: netto per maand = (netto per cyclus + horizoncredit) x {monthDays} / plekdagen, waarbij plekdagen de verwachte dagen per run zijn (plek opnieuw gevuld na elke mislukte eval, elk verloren funded account of het einde van de horizon van {fundedDays} dagen, plus {rebuyLagDays} dagen lege plek door de wachttijd bij opnieuw kopen per evalpoging); het horizoncredit is één extra payout-aanvraag voor een account dat aan het eind van de horizon nog open is, na aftrek van de winstverdeling en de kosten van de payoutmethode: het opneembare saldo, beperkt door de ladderstap, de aanvraaggrootte, het winstaandeel en de aanvraaglimieten, en alleen als er geen payoutladder en geen payoutwinstaandeel is ook beperkt door de winstpot voor payouts (cycluswinst sinds funding, een funded reset of de laatste payout bij plannen met een cycluspot, accountwinst bij plannen op accountwinst); een payoutladder die een onbetaalbare stap weigert, geeft 0 credit als de stap hoger is dan wat het account kan opnemen (het opneembare saldo, of het winstaandeel als dat lager is), en het credit is 0 zodra een limiet op payouts in totaal is bereikt of de payoutladder op is; het credit negeert de dageneis en de eis van kwalificerende dagen voor de payout, de consistency-regel, de minimale payoutwinst en de minimale aanvraag, omdat doorhandelen die zou halen; per maand zonder credit = netto per cyclus x {monthDays} / plekdagen, zonder het horizoncredit',
        oneSlot: 'één accountplek',
        slots: '{count} gekopieerde accountplekken samen (netto per cyclus, horizoncredit en de maandcijfers zijn één plek x {count})',
    },
    survivors:
        'overlevers = simulaties (van de {trials}) die de eval haalden en in funded nooit verloren gingen (de horizon bereikt of het account beëindigd); een resultaat met heel weinig overlevers komt uit een kleine steekproef met veel ruis en kun je niet zonder meer vertrouwen',
};
