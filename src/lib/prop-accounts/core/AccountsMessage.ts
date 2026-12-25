import { writeKeyedText } from '~/lib/i18n/KeyedText';
import {
    type FullTextContext,
    type MessageKey,
    type Translator,
} from '~/lib/i18n/Translator';

import { type UsdCents, usdCentsFromDollars, usdCentsText } from './UsdCents';

const PLAN_VALUE = 'plan';

export enum AccountsPartKind {
    Cents = 'cents',
    Conjunction = 'conjunction',
    Date = 'date',
    Joined = 'joined',
    Message = 'message',
    Percent = 'percent',
    SimulatedShare = 'simulated-share',
    WeekdayDate = 'weekday-date',
    WholeDollars = 'whole-dollars',
}

export interface AccountsMessage {
    readonly key: MessageKey<'propAccounts'>;
    readonly kind: AccountsPartKind.Message;
    readonly values: Readonly<Record<string, AccountsValue>>;
}

export type AccountsPart =
    | AccountsMessage
    | {
          readonly cents: UsdCents;
          readonly kind: AccountsPartKind.Cents;
      }
    | {
          readonly date: string;
          readonly kind: AccountsPartKind.Date | AccountsPartKind.WeekdayDate;
      }
    | {
          readonly dollars: number;
          readonly kind: AccountsPartKind.WholeDollars;
      }
    | {
          readonly fraction: number;
          readonly kind: AccountsPartKind.Percent;
      }
    | {
          readonly fraction: number;
          readonly kind: AccountsPartKind.SimulatedShare;
          readonly trials: null | number;
      }
    | {
          readonly kind: AccountsPartKind.Conjunction;
          readonly parts: readonly AccountsPart[];
      }
    | {
          readonly kind: AccountsPartKind.Joined;
          readonly parts: readonly AccountsPart[];
          readonly separator: string;
      };

export type AccountsText = FullTextContext<'propAccounts'>;

type AccountsValue = AccountsPart | number | string;

type MessageArguments<Key extends MessageKey<'propAccounts'>> =
    undefined extends TranslatorValues<Key>
        ? [key: Key]
        : [key: Key, values: PartValues<TranslatorValues<Key>>];

type PartValues<Values> = {
    readonly [Name in keyof Values]: string extends Values[Name]
        ? AccountsValue
        : Values[Name] extends bigint | number
          ? number
          : AccountsPart | Values[Name];
};

type TranslatorValues<Key extends MessageKey<'propAccounts'>> = Parameters<
    typeof translate<Key>
>[2];

export function accountsMessage<Key extends MessageKey<'propAccounts'>>(
    ...input: MessageArguments<Key>
): AccountsMessage;
export function accountsMessage(
    key: MessageKey<'propAccounts'>,
    values: AccountsMessage['values'] = {},
): AccountsMessage {
    return { key, kind: AccountsPartKind.Message, values };
}

export function accountsPartText(
    text: AccountsText,
    part: AccountsPart,
): string {
    switch (part.kind) {
        case AccountsPartKind.Cents: {
            return usdCentsText(text.format, part.cents);
        }
        case AccountsPartKind.Conjunction: {
            return text.format.conjunctionList(
                part.parts.map((item) => accountsPartText(text, item)),
            );
        }
        case AccountsPartKind.Date: {
            return text.format.date(part.date);
        }
        case AccountsPartKind.Joined: {
            return part.parts
                .map((item) => accountsPartText(text, item))
                .join(part.separator);
        }
        case AccountsPartKind.Message: {
            return messageText(text, part);
        }
        case AccountsPartKind.Percent: {
            return text.format.percent(part.fraction);
        }
        case AccountsPartKind.SimulatedShare: {
            return text.format.simulatedShare(part.fraction, part.trials);
        }
        case AccountsPartKind.WeekdayDate: {
            return text.format.weekdayDate(part.date);
        }
        case AccountsPartKind.WholeDollars: {
            return text.format.currency(part.dollars);
        }
    }
}

export function bothParts(parts: readonly AccountsPart[]): AccountsPart {
    const [first, ...rest] = parts;
    if (first === undefined) return joinedParts([], '');
    return rest.reduce<AccountsPart>(
        (joined, second) =>
            accountsMessage('list.both', { first: joined, second }),
        first,
    );
}

export function centsPart(cents: UsdCents): AccountsPart {
    return { cents, kind: AccountsPartKind.Cents };
}

export function conjunctionPart(parts: readonly AccountsPart[]): AccountsPart {
    return { kind: AccountsPartKind.Conjunction, parts };
}

export function datePart(date: string): AccountsPart {
    return { date, kind: AccountsPartKind.Date };
}

export function dollarsPart(amount: number): AccountsPart {
    return centsPart(usdCentsFromDollars(amount));
}

export function joinedParts(
    parts: readonly AccountsPart[],
    separator: string,
): AccountsPart {
    return { kind: AccountsPartKind.Joined, parts, separator };
}

export function percentPart(fraction: number): AccountsPart {
    return { fraction, kind: AccountsPartKind.Percent };
}

export function simulatedSharePart(
    fraction: number,
    trials: null | number,
): AccountsPart {
    return { fraction, kind: AccountsPartKind.SimulatedShare, trials };
}

export function weekdayDatePart(date: string): AccountsPart {
    return { date, kind: AccountsPartKind.WeekdayDate };
}

export function wholeDollarsPart(dollars: number): AccountsPart {
    return { dollars, kind: AccountsPartKind.WholeDollars };
}

function messageText(text: AccountsText, message: AccountsMessage): string {
    const values = Object.fromEntries(
        Object.entries(message.values).map(([name, value]) => [
            name,
            shownValue(text, name, value),
        ]),
    );
    return writeKeyedText(translate, text.t, message.key, values);
}

function shownValue(
    text: AccountsText,
    name: string,
    value: AccountsValue,
): number | string {
    if (typeof value === 'object') return accountsPartText(text, value);
    return typeof value === 'string' && name === PLAN_VALUE
        ? text.format.planName(value)
        : value;
}

function translate<Key extends MessageKey<'propAccounts'>>(
    t: Translator<'propAccounts'>,
    ...input: Parameters<typeof t<Key>>
): string {
    return t(...input);
}
