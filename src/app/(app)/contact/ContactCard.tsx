'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { ObjectCard, ObjectCardSize } from '~/components/ObjectCard';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { useOnLeave } from '~/components/useOnLeave';
import { type ContactInput, contactInputSchema } from '~/lib/schemas/contact';
import { type EmphasisHeading } from '~/lib/site/content';
import { useTRPC } from '~/trpc/react';

import { ContactForm } from './ContactForm';
import { sendFailure } from './sendFailure';

enum ContactStep {
    Rewriting = 'rewriting',
    Sent = 'sent',
    Writing = 'writing',
}

const SENT_HEADING: EmphasisHeading = { before: 'Message', emphasis: 'sent.' };
const WRITING_HEADING: EmphasisHeading = {
    before: 'Get in',
    emphasis: 'touch.',
};

export function ContactCard() {
    const api = useTRPC();
    const title = useRef<HTMLHeadingElement>(null);
    const [step, setStep] = useState(ContactStep.Writing);
    const [refusals, setRefusals] = useState(0);
    const form = useForm<ContactInput>({
        defaultValues: { email: '', honeypot: '', message: '', name: '' },
        mode: 'onTouched',
        resolver: zodResolver(contactInputSchema),
    });
    const message = useWatch({ control: form.control, name: 'message' });
    const refuse = () => setRefusals((count) => count + 1);
    const send = useMutation(
        api.contact.send.mutationOptions({
            networkMode: 'always',
            onError: refuse,
            onSuccess: () => setStep(ContactStep.Sent),
        }),
    );
    const isSent = step === ContactStep.Sent;

    useEffect(() => {
        if (isSent) title.current?.focus();
    }, [isSent]);

    const startOver = (next: ContactStep) => {
        form.reset({ ...form.getValues(), message: '' });
        send.reset();
        setStep(next);
    };
    useOnLeave(() => {
        if (isSent) startOver(ContactStep.Writing);
        else if (send.isError) send.reset();
    });

    return (
        <ObjectCard
            heading={isSent ? SENT_HEADING : WRITING_HEADING}
            lead={
                isSent
                    ? "Thanks, I'll reply soon."
                    : 'Drop a line for collaborations, questions or just a hello.'
            }
            object={
                <Letter
                    message={message}
                    refusals={refusals}
                    state={isSent ? LetterState.Sealed : LetterState.Open}
                />
            }
            size={ObjectCardSize.Slim}
            titleReference={title}
        >
            {isSent ? (
                <Button
                    className="object-card__rise"
                    onClick={() => startOver(ContactStep.Rewriting)}
                    type="button"
                    variant="outline"
                >
                    Write another message
                </Button>
            ) : (
                <>
                    <ObjectCardNotice>
                        {sendFailure(send.error)}
                    </ObjectCardNotice>
                    <ContactForm
                        form={form}
                        isPending={send.isPending}
                        onRefuse={refuse}
                        onSend={send.mutate}
                        startsAtMessage={step === ContactStep.Rewriting}
                    />
                </>
            )}
        </ObjectCard>
    );
}
