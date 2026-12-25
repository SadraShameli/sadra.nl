import { type OwnCodecToolId } from './toolCatalog';
import { type SavedScenarioRecord } from './urlState';

const TOOL_PARAMETER = 'tool';

export type ScenarioTool = null | OwnCodecToolId;

export function isScenarioOf(
    { params }: Pick<SavedScenarioRecord, 'params'>,
    tool: ScenarioTool,
): boolean {
    return new URLSearchParams(params).get(TOOL_PARAMETER) === tool;
}

export function queryOfToolScenario({
    params,
}: Pick<SavedScenarioRecord, 'params'>): string {
    const parameters = new URLSearchParams(params);
    parameters.delete(TOOL_PARAMETER);
    return parameters.toString();
}

export function scenarioQueryOf(query: string, tool: ScenarioTool): string {
    if (tool === null) return query;
    const parameters = new URLSearchParams(query);
    parameters.set(TOOL_PARAMETER, tool);
    return parameters.toString();
}
