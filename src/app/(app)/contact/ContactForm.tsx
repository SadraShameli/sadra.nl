'use client';

import { Send } from 'lucide-react';
import { useEffect } from 'react';
import { type UseFormReturn, useFormState } from 'react-hook-form';

import { FormControlField, FormTextField } from '~/components/FormFields';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Spinner } from '~/components/ui/spinner';
import { Textarea } from '~/components/ui/textarea';
import { type ContactInput } from '~/lib/schemas/contact';

export function ContactForm({
    form,
    isPending,
    onRefuse,
    onSend,
    startsAtMessage,
}: {
    readonly form: UseFormReturn<ContactInput>;
    readonly isPending: boolean;
    readonly onRefuse: () => void;
    readonly onSend: (input: ContactInput) => void;
    readonly startsAtMessage: boolean;
}) {
    const { control, handleSubmit, register, setFocus } = form;
    const { isDirty } = useFormState({ control });
    useBlockNavigationWhile(isDirty);

    useEffect(() => {
        if (startsAtMessage) setFocus('message');
    }, [setFocus, startsAtMessage]);

    const submit = handleSubmit((input) => {
        if (!isPending) onSend(input);
    }, onRefuse);

    return (
        <form
            className="contact-form"
            method="post"
            noValidate
            onSubmit={submit}
        >
            <div className="contact-form__sender object-card__rise">
                <FormTextField
                    autoComplete="name"
                    control={control}
                    label="Name"
                    name="name"
                    placeholder="Your name"
                />
                <FormTextField
                    autoComplete="email"
                    control={control}
                    label="Email"
                    name="email"
                    placeholder="you@example.com"
                    type="email"
                />
            </div>
            <div className="object-card__rise">
                <FormControlField
                    control={control}
                    label="Message"
                    name="message"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <Textarea
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            autoComplete="off"
                            id={id}
                            placeholder="What is it about?"
                            {...field}
                        />
                    )}
                </FormControlField>
            </div>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-2499.75 size-0 overflow-hidden"
            >
                <Label>
                    Leave this empty
                    <Input
                        autoComplete="off"
                        tabIndex={-1}
                        type="text"
                        {...register('honeypot')}
                    />
                </Label>
            </div>
            <Button
                aria-disabled={isPending}
                className="object-card__rise"
                type="submit"
            >
                {isPending ? <Spinner aria-hidden /> : <Send aria-hidden />}
                {isPending ? 'Sending…' : 'Send'}
            </Button>
        </form>
    );
}
