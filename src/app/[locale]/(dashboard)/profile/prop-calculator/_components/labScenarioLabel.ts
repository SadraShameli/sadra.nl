import { type ToolsText } from './ToolsText';

export enum LabScenarioName {
    FrequencyScale = 'Frequency-scale',
    GroupSplit = 'Group-split',
    New = 'New scenario',
    RiskScale = 'Risk-scale',
}

const MESSAGE_KEYS = {
    [LabScenarioName.FrequencyScale]: 'frequencyScale',
    [LabScenarioName.GroupSplit]: 'groupSplit',
    [LabScenarioName.New]: 'new',
    [LabScenarioName.RiskScale]: 'riskScale',
} as const satisfies Record<LabScenarioName, string>;

const LAB_SCENARIO_NAMES = Object.values(LabScenarioName);
const NAME_BY_LABEL: ReadonlyMap<string, LabScenarioName> = new Map(
    LAB_SCENARIO_NAMES.map((name) => [name, name]),
);

export function labScenarioLabel({ t }: ToolsText, label: string): string {
    const name = NAME_BY_LABEL.get(label);
    return name === undefined
        ? label
        : t(`lab.defaultName.${MESSAGE_KEYS[name]}`);
}

export function storedLabScenarioLabel(
    { t }: ToolsText,
    label: string,
): string {
    return (
        LAB_SCENARIO_NAMES.find(
            (name) => t(`lab.defaultName.${MESSAGE_KEYS[name]}`) === label,
        ) ?? label
    );
}
