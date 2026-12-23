import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { ListLimitNote } from '~/components/ListLimitNote';

it('says that older rows are left out once the list is as long as the limit', () => {
    expect(
        renderToStaticMarkup(
            <ListLimitNote count={200} limit={200} noun="workouts" />,
        ),
    ).toContain('Only the newest 200 workouts are listed.');
});

it('says nothing while every row fits', () => {
    expect(
        renderToStaticMarkup(
            <ListLimitNote count={199} limit={200} noun="workouts" />,
        ),
    ).toBe('');
});
