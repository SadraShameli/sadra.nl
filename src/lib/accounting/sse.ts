import 'server-only';

import { errorMessage } from '~/lib/errorMessage';
import { captureError } from '~/lib/observability/logger';
import { withoutQueryParameters } from '~/lib/observability/QueryParameters';

export function asSseResponse<T>(source: AsyncIterable<T>): Response {
    const encoder = new TextEncoder();
    const listener = new AbortController();
    const stream = new ReadableStream<Uint8Array>({
        cancel() {
            listener.abort();
        },
        async start(controller) {
            try {
                for await (const event of source) {
                    if (listener.signal.aborted) continue;
                    const payload = `data: ${JSON.stringify(event)}\n\n`;
                    controller.enqueue(encoder.encode(payload));
                }
            } catch (error) {
                captureError(error, { tag: 'accounting.stream' });
                if (listener.signal.aborted) return;
                const message = withoutQueryParameters(errorMessage(error));
                const payload = `event: error\ndata: ${JSON.stringify({
                    message,
                })}\n\n`;
                controller.enqueue(encoder.encode(payload));
            } finally {
                if (!listener.signal.aborted) controller.close();
            }
        },
    });
    return new Response(stream, {
        headers: {
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'Content-Type': 'text/event-stream; charset=utf-8',
            'X-Accel-Buffering': 'no',
        },
    });
}
