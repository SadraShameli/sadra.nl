import { rulebookFieldMessages } from './fields';
import { rulebookViewMessages } from './page';

export const rulebookPageMessages = {
    ...rulebookViewMessages,
    field: rulebookFieldMessages,
} as const;
