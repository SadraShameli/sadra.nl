import { PageStateBlob } from './toolCatalog';

export enum LinkParameter {
    DayStop = 'ds',
    EvalDayPolicy = 'dp',
    Portfolio = 'pf',
}

export const LAB_URL_PARAMETER = 'lab';

const PAGE_STATE_BLOB_PARAMETER: Readonly<Record<PageStateBlob, string>> = {
    [PageStateBlob.LabScenarios]: LAB_URL_PARAMETER,
    [PageStateBlob.Portfolio]: LinkParameter.Portfolio,
};

export const ALL_PAGE_STATE_BLOBS: readonly PageStateBlob[] =
    Object.values(PageStateBlob);

export function withPageStateBlobsOnly(
    query: string,
    pageBlobs: readonly PageStateBlob[],
): string {
    const parameters = new URLSearchParams(query);
    for (const blob of ALL_PAGE_STATE_BLOBS) {
        if (!pageBlobs.includes(blob)) {
            parameters.delete(PAGE_STATE_BLOB_PARAMETER[blob]);
        }
    }
    return parameters.toString();
}
