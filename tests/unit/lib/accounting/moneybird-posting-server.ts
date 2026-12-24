import { z } from 'zod';

import { moneybirdPeriodOf } from './moneybird-fake-api';

const PURCHASES = '/documents/purchase_invoices';
const SALES = '/external_sales_invoices';
const MAXIMUM_PER_PAGE = 100;

const detailSchema = z.object({
    ledger_account_id: z.string(),
    price: z.number(),
});

const invoiceInputSchema = z.object({
    date: z.string(),
    details_attributes: z.array(detailSchema),
    reference: z.string(),
});

const invoiceBodySchema = z.record(z.string(), invoiceInputSchema);

export enum LostAnswer {
    Arrived = 'arrived',
    Late = 'late',
}

interface PostedInvoice {
    readonly date: string;
    readonly details: readonly object[];
    readonly id: string;
    readonly path: string;
    payments: number;
    readonly reference: string;
}

export class MoneybirdPostingServer {
    private atOnce = 0;
    private readonly late: (() => void)[] = [];
    readonly created: string[] = [];
    readonly hidden = new Set<string>();
    readonly invoices: PostedInvoice[] = [];
    isLookupBroken = false;
    lists = 0;
    lostCreate: LostAnswer | null = null;
    lostPayment: LostAnswer | null = null;
    mostAtOnce = 0;
    onCreated: () => void = () => undefined;
    onListed: () => void = () => undefined;
    onPaid: () => void = () => undefined;
    requestsLeft = Infinity;

    readonly respond = async (
        input: Request | string | URL,
        init?: RequestInit,
    ): Promise<Response> => {
        this.atOnce += 1;
        this.mostAtOnce = Math.max(this.mostAtOnce, this.atOnce);
        try {
            await new Promise((resolve) => setTimeout(resolve, 1));
            return this.answer(
                new URL(input instanceof Request ? input.url : input),
                init,
            );
        } finally {
            this.atOnce -= 1;
        }
    };

    private answer(url: URL, init: RequestInit | undefined): Response {
        if (this.requestsLeft <= 0) {
            return Response.json(
                { error: 'Too many requests' },
                { headers: { 'Retry-After': '240' }, status: 429 },
            );
        }
        this.requestsLeft -= 1;
        const path = url.pathname.replace(/^\/api\/v2\/[^/]+/u, '');
        const method = init?.method ?? 'GET';
        if (path === '/contacts.json') {
            return Response.json(
                method === 'GET'
                    ? [{ company_name: 'Payer', id: 'contact' }]
                    : { company_name: 'Payer', id: 'contact' },
            );
        }
        const payment = /^(.*)\/([^/]+)\/payments\.json$/u.exec(path);
        if (payment !== null) return this.pay(payment[2] ?? '');
        const base = path.replace(/\.json$/u, '');
        if (base !== PURCHASES && base !== SALES) {
            throw new Error(`Unexpected request: ${method} ${path}`);
        }
        return method === 'POST'
            ? this.create(base, z.string().parse(init?.body))
            : this.list(base, url);
    }

    private create(path: string, body: string): Response {
        const [input] = Object.values(
            invoiceBodySchema.parse(JSON.parse(body)),
        );
        if (input === undefined) throw new Error('No invoice in the request');
        const id = `inv-${this.created.length + 1}`;
        this.created.push(input.reference);
        const invoice: PostedInvoice = {
            date: input.date,
            details: input.details_attributes,
            id,
            path,
            payments: 0,
            reference: input.reference,
        };
        const store = () => {
            this.invoices.push(invoice);
        };
        if (this.lostCreate !== null) this.lose(this.lostCreate, store);
        store();
        this.onCreated();
        return Response.json(jsonOf(invoice, this.hidden), { status: 201 });
    }

    private list(path: string, url: URL): Response {
        this.lists += 1;
        this.onListed();
        if (this.isLookupBroken) {
            return Response.json({ error: 'Broken' }, { status: 500 });
        }
        const perPage = Number(url.searchParams.get('per_page'));
        if (perPage > MAXIMUM_PER_PAGE) throw new Error('per_page too large');
        const page = Number(url.searchParams.get('page'));
        const { from, to } = moneybirdPeriodOf(url.searchParams.get('filter'));
        const found = this.invoices.filter((invoice) => {
            const day = invoice.date.replaceAll('-', '');
            return (
                invoice.path === path &&
                day >= from &&
                day <= to &&
                !this.hidden.has(invoice.id)
            );
        });
        return Response.json(
            found
                .slice((page - 1) * perPage, page * perPage)
                .map((invoice) => jsonOf(invoice, this.hidden)),
        );
    }

    private lose(how: LostAnswer, store: () => void): never {
        if (how === LostAnswer.Arrived) store();
        else this.late.push(store);
        throw new Error('Request timed out');
    }

    private pay(id: string): Response {
        const invoice = this.invoices.find((entry) => entry.id === id);
        if (invoice === undefined) throw new Error(`No invoice ${id}`);
        const store = () => {
            invoice.payments += 1;
        };
        if (this.lostPayment !== null) this.lose(this.lostPayment, store);
        store();
        const payment = { id: paymentId(invoice, invoice.payments) };
        this.onPaid();
        return Response.json(payment, { status: 201 });
    }

    deliverLate(): void {
        for (const store of this.late.splice(0)) store();
    }
}

function jsonOf(invoice: PostedInvoice, hidden: ReadonlySet<string>): object {
    const payments = Array.from({ length: invoice.payments }, (_, index) => ({
        id: paymentId(invoice, index + 1),
    }));
    return {
        currency: 'EUR',
        date: invoice.date,
        details: invoice.details,
        id: invoice.id,
        payments: payments.filter(({ id }) => !hidden.has(id)),
        reference: invoice.reference,
        total_price_incl_tax: '10',
    };
}

function paymentId({ id }: PostedInvoice, number: number): string {
    return `${id}-payment-${number}`;
}
