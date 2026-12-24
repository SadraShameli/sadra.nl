import { z } from 'zod';

const DESCRIPTION_MAX_LENGTH = 50;
const LIST_MAX = 2000;
const DEFAULT_LIMIT = 100;

const optionalText = z.string().optional();

const rowSchema = z.object({
    amount: z.number(),
    description: optionalText,
    ledgerId: z.number(),
});

const mutationSchema = z.object({
    checkPaymentReference: z.boolean().optional(),
    date: z.string(),
    description: z.string(),
    ledgerId: z.number(),
    paymentReference: optionalText,
    rows: z.array(rowSchema),
});

type StoredMutation = Partial<z.infer<typeof mutationSchema>> & {
    date: string;
    description: string;
    id: number;
};

export class EBoekhoudenPostingServer {
    private isLimited = false;
    details = 0;
    isAnswerLost = false;
    isFilterIgnored = false;
    isLimitedAfterRefusal = false;
    isLookupBroken = false;
    readonly mutations: StoredMutation[] = [];

    private create(body: string): Response {
        const input = mutationSchema.parse(JSON.parse(body));
        if (input.description.length > DESCRIPTION_MAX_LENGTH) {
            return refusal('MUT_999', 'Description is too long.');
        }
        const isKnown = this.mutations.some(
            ({ paymentReference }) =>
                paymentReference !== undefined &&
                paymentReference === input.paymentReference,
        );
        if (isKnown && input.checkPaymentReference === true) {
            this.isLimited = this.isLimitedAfterRefusal;
            return refusal('MUTA_008', 'Payment reference already exists.');
        }
        const id = this.mutations.length + 1;
        this.mutations.push({ ...input, id });
        if (this.isAnswerLost) throw new Error('Request timed out');
        return Response.json({ id }, { status: 201 });
    }

    private list(url: URL): Response {
        const limit = Number(url.searchParams.get('limit') ?? DEFAULT_LIMIT);
        if (limit < 1 || limit > LIST_MAX) {
            return refusal('PAGE_001', 'Limit must be between 1 and 2000.');
        }
        const offset = Number(url.searchParams.get('offset') ?? 0);
        const like = url.searchParams.get('description[like]');
        const [from = '', to = '9'] = (
            url.searchParams.get('date[range]') ?? ''
        ).split(',', 2);
        const items = this.mutations
            .filter(({ date }) => date >= from && date <= to)
            .filter(
                ({ description }) =>
                    like === null ||
                    this.isFilterIgnored ||
                    description.includes(like.replaceAll('%', '')),
            )
            .slice(offset, offset + limit)
            .map(({ date, id, ledgerId = 1, rows = [] }) => ({
                amount: rows[0]?.amount,
                date,
                id,
                ledgerId,
                type: 5,
            }));
        return Response.json({ count: items.length, items });
    }

    respond(input: Request | string | URL, init?: RequestInit): Response {
        const url = new URL(input instanceof Request ? input.url : input);
        if (url.pathname.endsWith('/session')) {
            return init?.method === 'DELETE'
                ? new Response(null, { status: 204 })
                : Response.json({ expiresIn: 3600, token: 'session-token' });
        }
        if (init?.method === 'POST') {
            return this.create(z.string().parse(init.body));
        }
        if (this.isLimited) {
            return Response.json(
                { code: 'API_001', status: 429, title: 'Rate limit reached.' },
                { headers: { 'Retry-After': '240' }, status: 429 },
            );
        }
        if (this.isLookupBroken) return new Response(null, { status: 400 });
        const detailId = /\/mutation\/(\d+)$/u.exec(url.pathname)?.[1];
        if (detailId === undefined) return this.list(url);
        this.details += 1;
        const found = this.mutations.find(({ id }) => id === Number(detailId));
        return Response.json({
            date: found?.date,
            description: found?.description,
            id: found?.id,
            ledgerId: found?.ledgerId ?? 1,
            rows: found?.rows ?? [],
            type: 5,
        });
    }
}

function refusal(code: string, title: string): Response {
    return Response.json(
        {
            code,
            errors: { 'object.field': [title] },
            status: 400,
            title,
            type: 'validation',
        },
        { status: 400 },
    );
}
