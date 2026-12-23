import { defineCommand } from 'citty';

const group = defineCommand({
    meta: {
        description:
            'Trade files for --trades: describe one, or make one from a win rate',
        name: 'trades',
    },
    subCommands: {
        check: async () => {
            const commandModule = await import('./check');
            return commandModule.default;
        },
        make: async () => {
            const commandModule = await import('./make');
            return commandModule.default;
        },
    },
});

export default group;
