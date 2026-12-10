import {
  Plus, MessageSquare, Folder, Clock, ArrowUp, BookOpen, Search, Check,
  Play, Square, Sun, Moon, FileText, PanelsTopLeft, ChevronRight, ChevronDown,
  X, Circle, LoaderCircle, Info, CircleCheck, CircleAlert, TriangleAlert,
  Copy, RotateCcw, Palette, Hash, Type, CornerDownRight, Calendar, Eye, EyeOff, Sparkles,
  type LucideProps,
} from 'lucide-react'

// Explicit imports keep the production bundle limited to the icons used here.
const icons = {
  plus: Plus, chat: MessageSquare, folder: Folder, clock: Clock, send: ArrowUp,
  book: BookOpen, search: Search, check: Check, play: Play, stop: Square,
  sun: Sun, moon: Moon, file: FileText, library: PanelsTopLeft,
  chevronRight: ChevronRight, chevronDown: ChevronDown, close: X,
  pending: Circle, loading: LoaderCircle, info: Info, success: CircleCheck,
  error: CircleAlert, warning: TriangleAlert, copy: Copy, reset: RotateCcw,
  color: Palette, number: Hash, text: Type, reference: CornerDownRight,
  sparkles: Sparkles, calendar: Calendar, eye: Eye, eyeOff: EyeOff,
} as const

export type IconName = keyof typeof icons
export function Icon({ name, size = 18, strokeWidth = 1.75, ...props }:
  LucideProps & { name: IconName }) {
  const Component = icons[name]
  return <Component size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props}/>
}

