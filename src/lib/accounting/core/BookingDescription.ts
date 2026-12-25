export const PART_SEPARATOR = ' | ';

interface DescribedMutation {
    readonly description: null | string;
    readonly paymentReference: null | string;
}

export function mutationTitle({
    description,
    paymentReference,
}: DescribedMutation): null | string {
    if (description === null || paymentReference === null) return description;
    const [key, name] = description.split(PART_SEPARATOR);
    return key === paymentReference && name !== undefined && name !== ''
        ? name
        : description;
}
