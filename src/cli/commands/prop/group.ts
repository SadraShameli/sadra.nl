import { defineCommand } from 'citty';

const group = defineCommand({
    meta: {
        description:
            'Prop-firm calculator: plan rules, simulations and ladder search',
        name: 'prop',
    },
    subCommands: {
        accounts: async () => {
            const commandModule = await import('./accounts/group');
            return commandModule.default;
        },
        advise: async () => {
            const commandModule = await import('./advise/command');
            return commandModule.default;
        },
        bankroll: async () => {
            const commandModule = await import('./bankroll/group');
            return commandModule.default;
        },
        compare: async () => {
            const commandModule = await import('./compare/command');
            return commandModule.default;
        },
        ladder: async () => {
            const commandModule = await import('./ladder/command');
            return commandModule.default;
        },
        live: async () => {
            const commandModule = await import('./live/command');
            return commandModule.default;
        },
        optimize: async () => {
            const commandModule = await import('./optimize/group');
            return commandModule.default;
        },
        plans: async () => {
            const commandModule = await import('./plans/command');
            return commandModule.default;
        },
        sim: async () => {
            const commandModule = await import('./sim/command');
            return commandModule.default;
        },
        trades: async () => {
            const commandModule = await import('./trades/group');
            return commandModule.default;
        },
    },
});

export default group;
