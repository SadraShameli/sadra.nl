import { defineCommand } from 'citty';

const group = defineCommand({
    meta: {
        description:
            'Trade files for --trades: describe one, make one from a win rate, or follow one account through it',
        name: 'trades',
    },
    subCommands: {
        check: async () => {
            const commandModule = await import('./check');
            return commandModule.default;
        },
        follow: async () => {
            const commandModule = await import('./follow');
            return commandModule.default;
        },
        make: async () => {
            const commandModule = await import('./make');
            return commandModule.default;
        },
    },
});

export default group;
