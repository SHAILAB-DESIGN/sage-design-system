import { Tooltip } from 'antd'
import { Icon } from '../icons/Icon'
import type { Mode } from '../theme/theme'

export function ModeSwitch({mode,onMode}:{mode:Mode;onMode:(mode:Mode)=>void}){
 return <div className="mode-switch" role="group" aria-label="主题模式">{(['light','dark'] as const).map(value=><Tooltip key={value} title={value==='light'?'亮色模式':'暗色模式'}><button type="button" aria-label={value==='light'?'亮色模式':'暗色模式'} aria-pressed={mode===value} onClick={()=>onMode(value)}><Icon name={value==='light'?'sun':'moon'} size={16}/></button></Tooltip>)}</div>
}

