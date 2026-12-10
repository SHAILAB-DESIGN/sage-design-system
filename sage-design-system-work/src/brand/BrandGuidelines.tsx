import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './BrandGuidelines.module.css'

type Mode = 'light' | 'dark'
type Props = {
  mode: Mode
  path: string
  onMode: (mode: Mode) => void
  onNavigate: (path: string) => void
}
const chapters = new Set(['intro', 'identity', 'styles', 'applications', 'guidelines', 'resources', 'maintenance'])

export default function BrandGuidelines({ mode, path, onMode, onNavigate }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [, , pagePart, sectionPart] = path.split('/')
  const page = pagePart === 'brand' ? 'brand' : 'ip'
  const section = chapters.has(sectionPart) ? sectionPart : ''
  const [initialSource] = useState(() => `${import.meta.env.BASE_URL}brand-guidelines/index.html?theme=${mode}#${page}${section ? '/' + section : ''}`)

  const synchronize = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'sage-brand-state', mode, page, section }, window.location.origin)
  }, [mode, page, section])

  useEffect(() => {
    synchronize()
  }, [synchronize])

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return
      const message = event.data
      if (!message || typeof message !== 'object') return
      if (message.type === 'sage-brand-ready') synchronize()
      if (message.type === 'sage-brand-theme' && (message.mode === 'light' || message.mode === 'dark')) onMode(message.mode)
      if (message.type === 'sage-brand-route' && (message.page === 'ip' || message.page === 'brand')) {
        const chapter = chapters.has(message.section) ? message.section : ''
        const nextPath = `/brand/${message.page}${chapter ? '/' + chapter : ''}`
        if (nextPath !== path) onNavigate(nextPath)
      }
      if (message.type === 'sage-brand-navigate' && ['/components', '/tokens'].includes(message.path)) onNavigate(message.path)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [onMode, onNavigate, path, synchronize])

  return <iframe ref={frame} className={styles.frame} src={initialSource} title="书生端砚品牌规范" onLoad={synchronize} />
}
