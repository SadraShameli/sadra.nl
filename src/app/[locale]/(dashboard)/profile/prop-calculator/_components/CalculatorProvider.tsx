'use client';

import { useQuery } from '@tanstack/react-query';
import {
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    ALL_FIRMS,
    type PlanOptIns,
    type SimInputs,
    type SimOutputs,
} from '~/lib/prop-calculator';
import { useTRPC } from '~/trpc/react';

import {
    buildDefaultLabScenarios,
    defaultCalculatorState,
} from './calculatorReducer';
import { buildSimInputs } from './calculatorSimInputs';
import { ComputationCache } from './computationCache';
import {
    isSlotWriteAllowed,
    type LadderResultSlot,
    type LadderSlotEvent,
} from './ladderResultSlot';
import { type CalculatorState, ChartType } from './types';
import { type UnreadLinkField } from './unreadLinkFields';
import { encodeState, type EncodeStateOptions } from './urlState';
import { type BaseSimulationRun, useBaseSimulation } from './useBaseSimulation';
import {
    type CalculatorActions,
    createCalculatorActions,
    ObjectiveOrigin,
    objectiveUrlModeOf,
    type PinnedScenario,
    pinScenario,
    signedInAutomaticObjective,
    signedInDefaultObjective,
    SIM_DEBOUNCE_MS,
    useCalculator,
} from './useCalculator';
import { ComputationCacheContext } from './useDebouncedSimulation';
import { useToolRulebook } from './useToolRulebook';
export enum ObjectiveQueryFailure {
    BankrollSummary = 'bankroll-summary',
    Rulebook = 'rulebook',
}

export interface AutomaticObjectiveBasis {
    availableCents: number;
    switchCents: null | number;
}

export interface AvailableBankroll {
    availableCents: null | number;
    isPending: boolean;
}

export interface CalculatorInputs {
    debouncedQuery: string;
    encodeOptions: EncodeStateOptions;
    firms: typeof ALL_FIRMS;
    planOptIns: PlanOptIns;
    simInputs: SimInputs;
    state: CalculatorState;
    unreadLink: readonly UnreadLinkField[];
}

export interface CalculatorLabSlots {
    chartType: ChartType;
    ladderSlot: LadderResultSlot | null;
    pinned: null | PinnedScenario;
}

export interface CalculatorProviderActions extends CalculatorActions {
    pinScenario: (
        source: Pick<CalculatorState, 'firm' | 'plan'>,
        result: SimOutputs,
    ) => void;
    registerBaseResultConsumer: () => () => void;
    setChartType: (chartType: ChartType) => void;
    unpinScenario: () => void;
    writeLadderSlot: (
        event: LadderSlotEvent,
        slot: LadderResultSlot | null,
    ) => void;
}

export interface ObjectiveChoice {
    automaticBasis: AutomaticObjectiveBasis | null;
    queryFailure: null | ObjectiveQueryFailure;
}

interface CalculatorContextValues {
    actions: CalculatorProviderActions;
    availableBankroll: AvailableBankroll;
    baseResult: BaseSimulationRun;
    cache: ComputationCache;
    inputs: CalculatorInputs;
    labSlots: CalculatorLabSlots;
    objectiveChoice: ObjectiveChoice;
}

interface CalculatorProviderProperties {
    children: ReactNode;
}

const DEFAULT_CHART_TYPE = ChartType.DaysToPassHistogram;

const NO_AVAILABLE_BANKROLL: AvailableBankroll = {
    availableCents: null,
    isPending: false,
};

const NO_OBJECTIVE_CHOICE: ObjectiveChoice = {
    automaticBasis: null,
    queryFailure: null,
};

const CalculatorInputsContext = createContext<CalculatorInputs | null>(null);
const BaseResultContext = createContext<BaseSimulationRun | null>(null);
const LabSlotsContext = createContext<CalculatorLabSlots | null>(null);
const CalculatorActionsContext =
    createContext<CalculatorProviderActions | null>(null);
const AvailableBankrollContext = createContext<AvailableBankroll>(
    NO_AVAILABLE_BANKROLL,
);
const ObjectiveChoiceContext =
    createContext<ObjectiveChoice>(NO_OBJECTIVE_CHOICE);

export function CalculatorProvider({ children }: CalculatorProviderProperties) {
    const api = useTRPC();
    const calculator = useCalculator();
    const [cache] = useState(() => new ComputationCache());
    const [consumerCount, setConsumerCount] = useState(0);
    const [pinned, setPinned] = useState<null | PinnedScenario>(null);
    const [chartType, setChartType] = useState<ChartType>(DEFAULT_CHART_TYPE);
    const [ladderSlot, setLadderSlot] = useState<LadderResultSlot | null>(null);

    const base = useBaseSimulation(
        calculator.simInputs,
        {
            hasConsumer: consumerCount > 0,
            mounted: calculator.mounted,
        },
        cache,
        SIM_DEBOUNCE_MS,
    );

    const calculatorActions = calculator.actions;
    const {
        applyAutomaticObjective,
        hasLinkObjective,
        objectiveOrigin,
        rememberAutomaticObjective,
    } = calculator;
    const { objective } = calculator.state;
    const initialObjective = useRef(objective);
    const hasChosenObjectiveReference = useRef(false);
    const [automaticBasis, setAutomaticBasis] =
        useState<AutomaticObjectiveBasis | null>(null);
    const {
        hasSession,
        isQueryError: isRulebookError,
        userRulebook: rulebook,
    } = useToolRulebook();
    const summaryQuery = useQuery(
        api.propAccounts.bankroll.summary.queryOptions(undefined, {
            enabled: hasSession,
            refetchOnWindowFocus: false,
            staleTime: Infinity,
        }),
    );
    const availableCents = summaryQuery.data?.availableCents;
    const isSummaryPending = summaryQuery.isPending;
    const availableBankroll = useMemo<AvailableBankroll>(
        () => ({
            availableCents: hasSession ? (availableCents ?? null) : null,
            isPending: hasSession && isSummaryPending,
        }),
        [availableCents, hasSession, isSummaryPending],
    );
    useEffect(() => {
        if (!hasSession || availableCents === undefined || rulebook === null) {
            rememberAutomaticObjective(null);
            setAutomaticBasis(null);
            return;
        }
        const automatic = signedInAutomaticObjective({
            availableCents,
            bankroll: rulebook.bankroll,
        });
        rememberAutomaticObjective(automatic);
        setAutomaticBasis(
            automatic === null
                ? null
                : {
                      availableCents,
                      switchCents: rulebook.bankroll.objectiveSwitchCents,
                  },
        );
    }, [availableCents, hasSession, rememberAutomaticObjective, rulebook]);
    useEffect(() => {
        if (
            !hasSession ||
            availableCents === undefined ||
            rulebook === null ||
            hasChosenObjectiveReference.current
        ) {
            return;
        }
        hasChosenObjectiveReference.current = true;
        const chosen = signedInDefaultObjective({
            availableCents,
            bankroll: rulebook.bankroll,
            hasLinkObjective,
            isObjectiveChanged:
                objectiveOrigin === ObjectiveOrigin.Chosen ||
                objective !== initialObjective.current,
        });
        if (chosen === null) return;
        applyAutomaticObjective(chosen);
    }, [
        applyAutomaticObjective,
        availableCents,
        hasLinkObjective,
        hasSession,
        objective,
        objectiveOrigin,
        rulebook,
    ]);
    const isAwaitingObjectiveChoice =
        hasSession && objectiveOrigin === ObjectiveOrigin.Default;
    const objectiveChoice = useMemo<ObjectiveChoice>(
        () => ({
            automaticBasis:
                objectiveOrigin === ObjectiveOrigin.Automatic
                    ? automaticBasis
                    : null,
            queryFailure: isAwaitingObjectiveChoice
                ? objectiveQueryFailure(summaryQuery.isError, isRulebookError)
                : null,
        }),
        [
            automaticBasis,
            isAwaitingObjectiveChoice,
            isRulebookError,
            objectiveOrigin,
            summaryQuery.isError,
        ],
    );
    const actions = useMemo<CalculatorProviderActions>(
        () => ({
            ...calculatorActions,
            pinScenario: (source, result) =>
                setPinned(pinScenario(source, result)),
            registerBaseResultConsumer: () => {
                setConsumerCount((count) => count + 1);
                return () => setConsumerCount((count) => count - 1);
            },
            setChartType,
            unpinScenario: () => setPinned(null),
            writeLadderSlot: (event, slot) => {
                if (slot === null || !isSlotWriteAllowed(event)) return;
                setLadderSlot(slot);
            },
        }),
        [calculatorActions],
    );

    const {
        debouncedQuery,
        encodeOptions,
        planOptIns,
        simInputs,
        state,
        unreadLink,
    } = calculator;
    const inputs = useMemo<CalculatorInputs>(
        () => ({
            debouncedQuery,
            encodeOptions,
            firms: ALL_FIRMS,
            planOptIns,
            simInputs,
            state,
            unreadLink,
        }),
        [
            debouncedQuery,
            encodeOptions,
            planOptIns,
            simInputs,
            state,
            unreadLink,
        ],
    );

    const { error, isPending, result } = base;
    const baseResult = useMemo<BaseSimulationRun>(
        () => ({ error, isPending, result }),
        [error, isPending, result],
    );

    const labSlots = useMemo<CalculatorLabSlots>(
        () => ({ chartType, ladderSlot, pinned }),
        [chartType, ladderSlot, pinned],
    );

    return (
        <CalculatorContexts
            actions={actions}
            availableBankroll={availableBankroll}
            baseResult={baseResult}
            cache={cache}
            inputs={inputs}
            labSlots={labSlots}
            objectiveChoice={objectiveChoice}
        >
            {children}
        </CalculatorContexts>
    );
}

export function PendingCalculatorProvider({
    children,
}: CalculatorProviderProperties) {
    const [contexts] = useState(pendingCalculatorContexts);
    return <CalculatorContexts {...contexts}>{children}</CalculatorContexts>;
}

export function useAvailableBankroll(): AvailableBankroll {
    return useContext(AvailableBankrollContext);
}

export function useBaseResult(): BaseSimulationRun {
    const { registerBaseResultConsumer } = useCalculatorActions();
    useEffect(() => registerBaseResultConsumer(), [registerBaseResultConsumer]);
    return required(useContext(BaseResultContext), 'useBaseResult');
}

export function useCalculatorActions(): CalculatorProviderActions {
    return required(
        useContext(CalculatorActionsContext),
        'useCalculatorActions',
    );
}

export function useCalculatorInputs(): CalculatorInputs {
    return required(useContext(CalculatorInputsContext), 'useCalculatorInputs');
}

export function useLabSlots(): CalculatorLabSlots {
    return required(useContext(LabSlotsContext), 'useLabSlots');
}

export function useObjectiveChoice(): ObjectiveChoice {
    return useContext(ObjectiveChoiceContext);
}

function CalculatorContexts({
    actions,
    availableBankroll,
    baseResult,
    cache,
    children,
    inputs,
    labSlots,
    objectiveChoice,
}: CalculatorContextValues & CalculatorProviderProperties) {
    return (
        <ComputationCacheContext.Provider value={cache}>
            <CalculatorActionsContext.Provider value={actions}>
                <CalculatorInputsContext.Provider value={inputs}>
                    <BaseResultContext.Provider value={baseResult}>
                        <LabSlotsContext.Provider value={labSlots}>
                            <AvailableBankrollContext.Provider
                                value={availableBankroll}
                            >
                                <ObjectiveChoiceContext.Provider
                                    value={objectiveChoice}
                                >
                                    {children}
                                </ObjectiveChoiceContext.Provider>
                            </AvailableBankrollContext.Provider>
                        </LabSlotsContext.Provider>
                    </BaseResultContext.Provider>
                </CalculatorInputsContext.Provider>
            </CalculatorActionsContext.Provider>
        </ComputationCacheContext.Provider>
    );
}

function noop(): void {
    return;
}

function objectiveQueryFailure(
    isSummaryFailed: boolean,
    isRulebookFailed: boolean,
): null | ObjectiveQueryFailure {
    if (isSummaryFailed) return ObjectiveQueryFailure.BankrollSummary;
    return isRulebookFailed ? ObjectiveQueryFailure.Rulebook : null;
}

function pendingCalculatorContexts(): CalculatorContextValues {
    const state = defaultCalculatorState(
        buildDefaultLabScenarios((name) => name),
    );
    const encodeOptions: EncodeStateOptions = {
        objectiveUrl: objectiveUrlModeOf(ObjectiveOrigin.Default),
    };
    return {
        actions: {
            ...createCalculatorActions(noop),
            pinScenario: noop,
            registerBaseResultConsumer: () => noop,
            setChartType: noop,
            unpinScenario: noop,
            writeLadderSlot: noop,
        },
        availableBankroll: NO_AVAILABLE_BANKROLL,
        baseResult: { error: null, isPending: true, result: null },
        cache: new ComputationCache(),
        inputs: {
            debouncedQuery: encodeState(state, encodeOptions).toString(),
            encodeOptions,
            firms: ALL_FIRMS,
            planOptIns: {
                takesFundedReset: state.takesFundedReset,
                takesOneTimeEarlyWithdrawal: state.takesOneTimeEarlyWithdrawal,
            },
            simInputs: buildSimInputs(state),
            state,
            unreadLink: [],
        },
        labSlots: {
            chartType: DEFAULT_CHART_TYPE,
            ladderSlot: null,
            pinned: null,
        },
        objectiveChoice: NO_OBJECTIVE_CHOICE,
    };
}

function required<T>(value: null | T, hook: string): T {
    if (value === null) {
        throw new Error(`${hook} must be used inside CalculatorProvider`);
    }
    return value;
}
