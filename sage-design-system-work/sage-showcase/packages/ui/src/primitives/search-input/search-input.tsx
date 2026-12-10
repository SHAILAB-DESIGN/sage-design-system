/**
 * 列表页搜索框：antd Input + 清除按钮（图标与名称同 ui Input），聚焦时只变边框色、不加外发光。
 *
 * 全部表单控件已在主题层去掉聚焦外发光（见 input.theme.ts）；这里的覆盖保留作双保险。
 * 外发光来自 `:focus-within` 的 box-shadow，这里用语义样式 `styles.root` 覆盖，
 * 不写 `.ant-*` 选择器。
 */
import React, { forwardRef } from 'react';
import { Input, type InputProps, type InputRef } from 'antd';
import { useClearable } from '../input/input';

export const SearchInput = forwardRef<InputRef, InputProps>(
    function SearchInput({ allowClear = true, styles, ...props }, ref) {
        const clearable = useClearable(allowClear);
        return (
            <Input
                ref={ref}
                allowClear={clearable}
                styles={
                    typeof styles === 'function'
                        ? styles
                        : {
                              ...styles,
                              root: { boxShadow: 'none', ...styles?.root },
                          }
                }
                {...props}
            />
        );
    }
);
