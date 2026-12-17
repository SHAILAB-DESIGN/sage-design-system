import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
    stories: [
        '../packages/ui/src/primitives/**/*.stories.@(ts|tsx)',
        '../packages/ui/src/composite/**/*.stories.@(ts|tsx)',
        '../packages/icons/src/**/*.stories.@(ts|tsx)',
    ],
    addons: ['@storybook/addon-docs'],
    framework: {
        name: '@storybook/react-vite',
        options: {},
    },
    viteFinal(viteConfig) {
        return {
            ...viteConfig,
            publicDir: false,
        };
    },
};

export default config;
