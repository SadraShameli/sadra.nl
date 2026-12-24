import { siteTools } from '~/lib/site/content';

import { ToolBoardRow } from './ToolBoardRow';

export function ToolBoard() {
    return (
        <ul className="app-home__tools m-0 list-none border-b border-line p-0">
            {siteTools.map((tool) => (
                <li key={tool.ticker}>
                    <ToolBoardRow tool={tool} />
                </li>
            ))}
        </ul>
    );
}
