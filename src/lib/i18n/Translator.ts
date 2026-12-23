import {
    type createTranslator,
    type MessageKeys,
    type NamespaceKeys,
    type NestedKeyOf,
    type NestedValueOf,
} from 'use-intl/core';

import { type TranslateErrorText } from './ErrorText';
import { type LocaleFormat } from './LocaleFormat';
import { type Messages } from './messages';

export interface FullTextContext<
    Namespace extends MessageNamespace,
> extends TextContext<Namespace> {
    readonly writeError: TranslateErrorText;
}

export type MessageKey<Namespace extends MessageNamespace> = MessageKeys<
    NestedValueOf<Messages, Namespace>,
    NestedKeyOf<NestedValueOf<Messages, Namespace>>
>;

export type MessageNamespace = NamespaceKeys<Messages, NestedKeyOf<Messages>>;

export interface TextContext<Namespace extends MessageNamespace> {
    readonly format: LocaleFormat;
    readonly t: Translator<Namespace>;
}

export type Translator<Namespace extends MessageNamespace> = ReturnType<
    typeof createTranslator<Messages, Namespace>
>;
