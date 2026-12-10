import type { ConfigProviderProps } from 'antd'
import { Icon } from './Icon'
const close = <Icon name="close" size={14}/>
const loading = <Icon name="loading" className="sage-icon-spin"/>
export const dropdownChevron = <Icon name="chevronDown" size={14}/>
const clear = { clearIcon: close }

// Public AntD extension points: no dependency patches or CSS replacement of SVG paths.
export const antdIcons: ConfigProviderProps = {
  modal: { closeIcon: close },
  drawer: { closeIcon: close },
  collapse: { expandIcon: ({ isActive }) => <Icon name={isActive ? 'chevronDown' : 'chevronRight'} size={14}/> },
  cascader: { suffix: dropdownChevron, expandIcon: <Icon name="chevronRight" size={14}/> },
  select: { suffixIcon: dropdownChevron, clearIcon: close, removeIcon: close, menuItemSelectedIcon: <Icon name="check" size={14}/>, loadingIcon: loading },
  inputSearch: { searchIcon: <Icon name="search" size={16}/> },
  inputPassword: { iconRender: visible => <Icon name={visible ? 'eye' : 'eyeOff'} size={16}/> },
  alert: { closeIcon: close, successIcon: <Icon name="success"/>, infoIcon: <Icon name="info"/>, warningIcon: <Icon name="warning"/>, errorIcon: <Icon name="error"/> },
  notification: { closeIcon: close },
  button: { loadingIcon: loading },
  spin: { indicator: loading },
  datePicker: { suffixIcon: <Icon name="calendar" size={14}/>, allowClear: clear },
  timePicker: { suffixIcon: <Icon name="clock" size={14}/>, allowClear: clear },
  breadcrumb: { separator: <Icon name="chevronRight" size={12}/>, dropdownIcon: <Icon name="chevronDown" size={12}/> },
}

