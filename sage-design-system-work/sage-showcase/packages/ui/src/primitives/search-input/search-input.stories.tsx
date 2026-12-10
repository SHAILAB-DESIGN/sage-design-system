import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput } from './search-input';

const meta = {
    title: '组件/基础控件/SearchInput',
    tags: ['status-draft'],
    component: SearchInput,
    parameters: {
        design: {
            name: '搜索框',
            type: 'figma',
            url: 'https://www.figma.com/design/EnDl2lL8zsKVPyRDR5zIpS/?node-id=393-1264',
        },
    },
    args: { placeholder: '搜索项目', style: { width: 240 } },
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 聚焦只变边框色、不加外发光；默认带清除按钮。 */
export const Default: Story = { name: '默认' };
export const WithValue: Story = {
    name: '有值',
    args: { defaultValue: '蛋白质' },
};
export const Disabled: Story = {
    name: '禁用',
    args: { disabled: true },
};
