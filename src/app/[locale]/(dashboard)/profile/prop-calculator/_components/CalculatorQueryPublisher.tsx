'use client';

import { useEffect } from 'react';

import {
    forgetCalculatorQuery,
    publishCalculatorQuery,
} from '~/app/[locale]/(dashboard)/_components/calculatorQuery';

import { useCalculatorInputs } from './CalculatorProvider';

export function CalculatorQueryPublisher() {
    const { debouncedQuery } = useCalculatorInputs();
    useEffect(() => {
        publishCalculatorQuery(debouncedQuery);
    }, [debouncedQuery]);
    useEffect(() => forgetCalculatorQuery, []);
    return null;
}
