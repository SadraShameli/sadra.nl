import { expect, it } from 'vitest';

import { authDatabaseAdapter } from '~/lib/auth/databaseAdapter';

import {
    createFakeDatabase,
    TransactionStep,
    transactionSteps,
} from '../../server/fakeDatabase';

function where(field: string) {
    return [{ field, value: 'user-1' }];
}

it('undoes a user delete as a whole when one statement is refused', async () => {
    const { database, queries } = createFakeDatabase(({ text }) => {
        if (text.startsWith('delete from "sadranl_user"')) {
            throw new Error('refused by a foreign key');
        }
        return [];
    });
    const adapter = authDatabaseAdapter(database)({});

    await expect(
        adapter.transaction(async (transaction) => {
            await transaction.deleteMany({
                model: 'account',
                where: where('userId'),
            });
            await transaction.deleteMany({ model: 'user', where: where('id') });
        }),
    ).rejects.toThrow();

    expect(transactionSteps(queries)).toEqual([
        TransactionStep.Begin,
        TransactionStep.Rollback,
    ]);
});
