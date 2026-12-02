import type { Elements, Register, RenderNode } from 'claude-code'

// clawd は起動画面の Clawd と同じテーマキー。黒背景だと暗く読みにくいため、明度を上げた hex を bright として用意する
const CLAWD_COLOR = 'claude'
const BRIGHT_COLOR = '#F9B694'

// auto: 明るいオレンジは白背景で読みにくいため、ダーク系のテーマのときだけ bright にする。
// テーマ名から明暗が判らない（ターミナルに合わせる設定など）ときは、テーマ側で明暗に合わせてある clawd に任せる
function resolveReplyColor(colorName: string, themeName: string | undefined): string {
  if (colorName === 'clawd') {
    return CLAWD_COLOR
  }
  if (colorName === 'bright') {
    return BRIGHT_COLOR
  }
  return themeName?.startsWith('dark') === true ? BRIGHT_COLOR : CLAWD_COLOR
}
// 標準の描画でインラインコードに使われる色に合わせる
const INLINE_CODE_COLOR = 'permission'
// 標準の描画が返信の先頭に付ける記号。hook で行全体を描き直すと消えるため自前で付ける
const REPLY_BULLET = '⏺'
const GUTTER_COLUMNS = 2

type TerminalElements = Elements['terminal']
type Block = { kind: 'markdown'; text: string } | { kind: 'lines'; lines: string[] }

const FENCE_PATTERN = /^\s*(`{3,}|~{3,})/
const TABLE_ROW_PATTERN = /^\s*\|/
const QUOTE_PATTERN = /^\s*>/
const RULE_PATTERN = /^\s*([-*_])(\s*\1){2,}\s*$/
const HEADING_PATTERN = /^(#{1,6})\s+(.*)$/
const LIST_ITEM_PATTERN = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
// 1 文字の `_` 強調は snake_case を誤って斜体にしやすいため拾わない
const INLINE_PATTERN = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s][^*]*?)\*/g

// 表・引用・区切り線は自前で描くと標準の表示から崩れるため、色を諦めて標準の Markdown に任せる
function isPassthroughLine(line: string): boolean {
  return TABLE_ROW_PATTERN.test(line) || QUOTE_PATTERN.test(line) || RULE_PATTERN.test(line)
}

function splitBlocks(text: string): Block[] {
  const blocks: Block[] = []
  const lines = text.split('\n')

  const append = (kind: Block['kind'], line: string) => {
    const last = blocks[blocks.length - 1]
    if (last?.kind === 'lines' && kind === 'lines') {
      last.lines.push(line)
    } else if (last?.kind === 'markdown' && kind === 'markdown') {
      last.text += `\n${line}`
    } else {
      blocks.push(kind === 'lines' ? { kind, lines: [line] } : { kind, text: line })
    }
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]!
    const fence = FENCE_PATTERN.exec(line)
    i += 1

    // コードブロックは標準の Markdown に任せ、構文の色分けを残す
    if (fence !== null) {
      const marker = fence[1]!
      append('markdown', line)
      while (i < lines.length) {
        const inner = lines[i]!
        append('markdown', inner)
        i += 1
        if (inner.trim().startsWith(marker)) {
          break
        }
      }
      continue
    }

    append(isPassthroughLine(line) ? 'markdown' : 'lines', line)
  }

  return blocks
}

function renderInline(el: TerminalElements, text: string): RenderNode[] {
  const { Text, Link } = el
  const nodes: RenderNode[] = []
  let cursor = 0

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const [whole, code, bold, linkLabel, linkHref, italic] = match
    if (match.index > cursor) {
      nodes.push(text.slice(cursor, match.index))
    }
    cursor = match.index + whole.length

    if (code !== undefined) {
      nodes.push(<Text color={INLINE_CODE_COLOR}>{code}</Text>)
    } else if (bold !== undefined) {
      nodes.push(<Text bold>{renderInline(el, bold)}</Text>)
    } else if (linkLabel !== undefined && linkHref !== undefined) {
      nodes.push(<Link href={linkHref} label={linkLabel} />)
    } else if (italic !== undefined) {
      nodes.push(<Text italic>{renderInline(el, italic)}</Text>)
    }
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor))
  }

  return nodes
}

function renderLine(el: TerminalElements, color: string, line: string): RenderNode {
  const { Box, Text } = el

  if (line.trim() === '') {
    return <Text> </Text>
  }

  const heading = HEADING_PATTERN.exec(line)
  if (heading !== null) {
    const isTopLevel = heading[1]!.length === 1
    return (
      <Text color={color} bold underline={isTopLevel}>
        {renderInline(el, heading[2]!)}
      </Text>
    )
  }

  const listItem = LIST_ITEM_PATTERN.exec(line)
  if (listItem !== null) {
    const [, indent, rawMarker, body] = listItem
    const marker = /\d/.test(rawMarker!) ? rawMarker! : '-'
    // 箇条書きは文中の色と並ぶとうるさく見えたため、既定の文字色のままにする。
    // 折り返した 2 行目以降を本文の頭に揃えるため、記号と本文を別の列に置く
    return (
      <Box flexDirection="row">
        <Box flexShrink={0}>
          <Text>{`${indent}${marker} `}</Text>
        </Box>
        <Box flexShrink={1}>
          <Text>{renderInline(el, body!)}</Text>
        </Box>
      </Box>
    )
  }

  return <Text color={color}>{renderInline(el, line)}</Text>
}

// 空行の連続は 1 行にまとめ、ブロックの頭と末尾の空行は落とす。標準の描画も段落の間を 1 行しか空けない
function normalizeBlankLines(lines: readonly string[]): string[] {
  const collapsed = lines.filter((line, i) => line.trim() !== '' || (i > 0 && lines[i - 1]!.trim() !== ''))
  while (collapsed.length > 0 && collapsed[0]!.trim() === '') {
    collapsed.shift()
  }
  while (collapsed.length > 0 && collapsed[collapsed.length - 1]!.trim() === '') {
    collapsed.pop()
  }
  return collapsed
}

// 空行だけのブロックを残すと rowGap の分だけ余計な空きができる
function hasContent(block: Block): boolean {
  return block.kind === 'markdown' || block.lines.some(line => line.trim() !== '')
}

function renderBlock(el: TerminalElements, color: string, block: Block): RenderNode {
  if (block.kind === 'markdown') {
    return <el.Markdown text={block.text} />
  }

  return (
    <el.Box flexDirection="column">
      {normalizeBlankLines(block.lines).map(line => renderLine(el, color, line))}
    </el.Box>
  )
}

export const register: Register = (on, options) => {
  const colorName = String(options.color ?? 'auto')
  let themeName: string | undefined

  // 描画中に $ を呼ばずに済むよう、テーマ名は開始時と変更時に控えておく
  on('session.start', async ($, e, next) => {
    const themeRow = (await $.config.list()).find(row => row.key === 'theme')
    themeName = typeof themeRow?.value === 'string' ? themeRow.value : undefined
    $.ui.invalidate('ui.render')
    return next(e)
  })

  on('config.set', { key: 'theme' }, async ($, e, next) => {
    const result = await next(e)
    if (typeof result.value === 'string') {
      themeName = result.value
      $.ui.invalidate('ui.render')
    }
    return result
  })

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const color = resolveReplyColor(colorName, themeName)
    const el = $.ui.resolve(e)
    const { Box, Text } = el

    return (
      <Box flexDirection="row">
        <Box width={GUTTER_COLUMNS} flexShrink={0}>
          <Text>{e.props.isFirstOfReply ? REPLY_BULLET : ''}</Text>
        </Box>
        <Box flexDirection="column" flexGrow={1} flexShrink={1} rowGap={1}>
          {splitBlocks(e.props.text).filter(hasContent).map(block => renderBlock(el, color, block))}
        </Box>
      </Box>
    )
  })
}
