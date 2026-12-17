import React from 'react';
import type { Preview } from '@storybook/react-vite';
import '@inkstone/ui/tokens.css';
import '@inkstone/ui/base.css';
import '@inkstone/ui/scrollbar.css';
import { UIProviders } from '@inkstone/ui';

const preview: Preview = {
    decorators: [
        Story => (
            <UIProviders themeId="light">
                <div style={{ padding: 'var(--spacing-16)' }}>
                    <Story />
                </div>
            </UIProviders>
        ),
    ],
    parameters: {
        layout: 'padded',
    },
};

export default preview;
