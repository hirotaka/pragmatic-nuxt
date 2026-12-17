import { createHighlighter, type Highlighter } from 'shiki'
import { createJavaScriptRegexEngine } from 'shiki/engine-javascript.mjs'

let highlighter: Promise<Highlighter | undefined> | undefined

export function useHighlighter() {
  return highlighter ??= createHighlighter({
    langs: ['vue', 'js', 'ts', 'css', 'html', 'json', 'yaml', 'markdown', 'bash'],
    themes: ['material-theme-palenight', 'material-theme-lighter'],
    engine: createJavaScriptRegexEngine()
  }).catch((error) => {
    highlighter = undefined
    console.warn('Syntax highlighting unavailable. Showing plain code.', error)
    return undefined
  })
}
