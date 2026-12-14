import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
} from '~/components/ui/avatar';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { FieldSeparator } from '~/components/ui/field';
import { Slider } from '~/components/ui/slider';
import { Switch } from '~/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';

it('keeps the site variants alongside registry sizes and slots', () => {
    const markup = renderToStaticMarkup(
        <>
            <Button size="xs" variant="capsule">
                Details
            </Button>
            <Button aria-label="More" size="icon-xs" variant="glass" />
            <Badge variant="secondary">New</Badge>
            <AvatarGroup>
                <Avatar size="sm">
                    <AvatarFallback>A</AvatarFallback>
                    <AvatarBadge />
                </Avatar>
                <AvatarGroupCount>+2</AvatarGroupCount>
            </AvatarGroup>
            <FieldSeparator>or</FieldSeparator>
            <Switch aria-label="Notifications" size="sm" />
            <Tabs defaultValue="account" orientation="vertical">
                <TabsList variant="line">
                    <TabsTrigger value="account">Account</TabsTrigger>
                </TabsList>
            </Tabs>
            <ToggleGroup spacing={2} type="single">
                <ToggleGroupItem value="a">A</ToggleGroupItem>
            </ToggleGroup>
        </>,
    );
    const host = document.createElement('div');
    host.innerHTML = markup;
    for (const selector of [
        '[data-slot=button][data-size=xs][data-variant=capsule]',
        '[data-slot=button][data-size=icon-xs][data-variant=glass]',
        '[data-slot=badge][data-variant=secondary]',
        '[data-slot=avatar-group] [data-slot=avatar][data-size=sm] [data-slot=avatar-badge]',
        '[data-slot=avatar-group-count]',
        '[data-slot=field-separator-content]',
        '[data-slot=switch][data-size=sm]',
        '[data-slot=tabs][data-orientation=vertical] [data-slot=tabs-list][data-variant=line]',
        '[data-slot=toggle-group-item][data-spacing="2"]',
    ])
        expect(host.querySelector(selector), selector).not.toBeNull();
});

it('renders each slider thumb and forwards the accessible name to a single thumb', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const host = document.createElement('div');
    const root = createRoot(host);
    try {
        act(() => root.render(<Slider defaultValue={[20, 80]} />));
        expect(host.querySelectorAll('[role=slider]')).toHaveLength(2);
        act(() =>
            root.render(
                <Slider aria-label="Volume" defaultValue={[40]} key="volume" />,
            ),
        );
        expect(host.querySelectorAll('[role=slider]')).toHaveLength(1);
        expect(
            host.querySelector('[role=slider]')?.getAttribute('aria-label'),
        ).toBe('Volume');
    } finally {
        act(() => root.unmount());
        vi.unstubAllGlobals();
    }
});
