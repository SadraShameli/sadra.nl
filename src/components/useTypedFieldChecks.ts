import { type SyntheticEvent, useRef } from 'react';
import {
    type FieldPath,
    type FieldValues,
    type UseFormReturn,
} from 'react-hook-form';

interface TypedFieldChecks {
    readonly onBlur: (event: SyntheticEvent<HTMLFormElement>) => void;
    readonly onChange: (event: SyntheticEvent<HTMLFormElement>) => void;
}

export function useTypedFieldChecks<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    getFieldState,
    getValues,
    trigger,
}: UseFormReturn<TFieldValues, unknown, TTransformedValues>): TypedFieldChecks {
    const typed = useRef(new Set<FieldPath<TFieldValues>>());
    const fieldOf = ({ target }: SyntheticEvent<HTMLFormElement>) => {
        if (
            !(target instanceof HTMLInputElement) &&
            !(target instanceof HTMLTextAreaElement)
        )
            return;
        return Object.keys(getValues()).find(
            (name): name is FieldPath<TFieldValues> => name === target.name,
        );
    };
    return {
        onBlur: (event) => {
            const name = fieldOf(event);
            if (name !== undefined && typed.current.delete(name))
                void trigger(name);
        },
        onChange: (event) => {
            const name = fieldOf(event);
            if (name === undefined) return;
            typed.current.add(name);
            if (getFieldState(name).invalid) void trigger(name);
        },
    };
}
