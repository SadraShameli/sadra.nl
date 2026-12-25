import { type FocusEvent, useLayoutEffect, useRef, useState } from 'react';

export function useFieldEditing() {
    const [isEditing, setIsEditing] = useState(false);
    const isPressed = useRef(false);
    const fieldToSelect = useRef<HTMLInputElement | null>(null);
    useLayoutEffect(() => {
        if (!isEditing) return;
        fieldToSelect.current?.select();
        fieldToSelect.current = null;
    }, [isEditing]);
    return {
        end: () => {
            isPressed.current = false;
            setIsEditing(false);
        },
        focus: ({ currentTarget }: FocusEvent<HTMLInputElement>) => {
            if (!isPressed.current) fieldToSelect.current = currentTarget;
            setIsEditing(true);
        },
        isEditing,
        press: () => {
            isPressed.current = true;
        },
        start: () => setIsEditing(true),
    };
}
