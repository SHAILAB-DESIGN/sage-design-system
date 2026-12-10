import { createContext, useContext } from 'react'
import type { Mode, RoleKey, Settings } from './roles'
type ContextValue={settings:Settings;update:(change:(s:Settings)=>Settings)=>void;undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean;saveError:boolean;setRole:(mode:Mode,key:RoleKey,value?:string)=>void}
export const ThemeSettingsContext=createContext<ContextValue|null>(null)

export function useThemeSettings(){const context=useContext(ThemeSettingsContext);if(!context)throw Error('ThemeSettingsProvider missing');return context}

