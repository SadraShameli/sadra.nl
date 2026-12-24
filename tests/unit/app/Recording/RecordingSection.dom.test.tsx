import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            recording: {
                getRecordingsNoFile: {
                    query: () => ({
                        data: undefined,
                        isError: true,
                        isPending: false,
                        refetch: vi.fn(),
                    }),
                },
            },
        },
    });
});
vi.mock('~/app/[locale]/(app)/_components/Recording/HeadphoneStage', () => ({
    HeadphoneStage: ({ children }: { children: unknown }) => children,
}));

const { default: RecordingSection } =
    await import('~/app/[locale]/(app)/_components/Recording/Recording');

it('says the recordings could not be loaded instead of calling them missing', () => {
    const html = renderToStaticMarkup(
        <RecordingSection
            decorVideo={
                {} as Parameters<typeof RecordingSection>[0]['decorVideo']
            }
        />,
    );
    expect(html).toContain('Could not load recordings.');
    expect(html).not.toContain('No recordings yet');
});
