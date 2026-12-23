import { type propEngineAdvisorEngineMessages } from '~/lib/i18n/messages/en/propEngine/advisor/engine';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorEngineMessages: Translated<
    typeof propEngineAdvisorEngineMessages
> = {
    belowOneContract:
        'niet te plaatsen: het is minder dan één contract bij de ingevulde stop',
    ladderRefused:
        'ladderzoekopdracht niet uitgevoerd: raster te groot ({size} ladders, boven de limiet van {limit})',
};
