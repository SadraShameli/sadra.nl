import { zodResolver } from '@hookform/resolvers/zod';
import { type FieldValues, type Resolver } from 'react-hook-form';
import { type z } from 'zod';

export function schemaResolver<
    Schema extends z.ZodType<FieldValues, FieldValues>,
>(schema: Schema): Resolver<z.input<Schema>, unknown, z.output<Schema>> {
    return zodResolver<
        Schema['_zod']['input'],
        unknown,
        Schema['_zod']['output'],
        Schema
    >(schema);
}
