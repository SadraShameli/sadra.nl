import { type fundedOptimizerMessages } from '~/lib/i18n/messages/en/propToolPages/fundedOptimizer';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFundedOptimizerMessages: Translated<
    typeof fundedOptimizerMessages
> = {
    allLose: 'Met deze invoer verliest elke rij geld.',
    basis: 'Je houdt {cushion} buffer over en vraagt {payout} per payout{source, select, own {} mixed { (deels uit het regelboek)} other { (uit het regelboek)}}.',
    heading: 'Manieren om een funded account te handelen',
    percentNeedsStop:
        'Kies een instrument en een stop om ook risico’s te vergelijken die met je buffer meebewegen',
    progress: '{completed} van {total} vergeleken',
    refusal: {
        'invalid-lists': 'Deze keuzes kunnen niet worden vergeleken: {issues}',
        'ladder-rung-below-one-contract':
            'Elk risico in de ladder is kleiner dan één contract bij deze stop.',
        'no-candidates':
            'Bij dit risico en deze stop is er niets te vergelijken.',
        'percent-needs-stop': 'Kies eerst een instrument en een stop.',
    },
    survivorsNote:
        '“Blijft funded” is het deel van {trials} simulaties dat slaagt en het account houdt. Is dat klein, dan kan het resultaat geluk zijn. ± is de marge van de simulatie.',
    trialsReduced:
        'Gebruikt {max} simulaties per rij in plaats van {requested}',
};
