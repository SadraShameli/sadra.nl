import { z } from 'zod';

const JSON_TOKEN = /"(?:[^"\\]|\\.)*"|[[\]{}]/gu;

const writtenTextSchema = z.string();

export interface KeyedTextMatch<Value> {
    readonly after: string;
    readonly before: string;
    readonly key: string;
    readonly values: Readonly<Record<string, Value>>;
}

export class KeyedTextCodec<Value> {
    private readonly payloadSchema;

    constructor(
        private readonly prefix: string,
        valueSchema: z.ZodType<Value>,
    ) {
        this.payloadSchema = z.tuple([
            z.string(),
            z.record(z.string(), valueSchema),
        ]);
    }

    encode(key: string, values: object = {}): string {
        return `${this.prefix}${JSON.stringify([key, values])}`;
    }

    find(text: string): KeyedTextMatch<Value> | null {
        const start = text.indexOf(this.prefix);
        if (start === -1) return null;
        const encoded = text.slice(start + this.prefix.length);
        const length = jsonLength(encoded);
        const payload = this.payloadSchema.safeParse(
            parsedJson(encoded.slice(0, length)),
        );
        if (!payload.success) return null;
        const [key, values] = payload.data;
        return {
            after: encoded.slice(length),
            before: text.slice(0, start),
            key,
            values,
        };
    }
}

export function writeKeyedText(
    translate: (...input: never[]) => string,
    ...input: readonly unknown[]
): string {
    return writtenTextSchema.parse(Reflect.apply(translate, undefined, input));
}

function jsonLength(text: string): number {
    let depth = 0;
    for (const { 0: token, index } of text.matchAll(JSON_TOKEN)) {
        if (token === '[' || token === '{') depth += 1;
        else if (token === ']' || token === '}') depth -= 1;
        if (depth === 0) return index + token.length;
    }
    return text.length;
}

function parsedJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch (error) {
        if (error instanceof SyntaxError) return null;
        throw error;
    }
}
