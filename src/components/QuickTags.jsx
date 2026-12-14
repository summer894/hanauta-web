import { useMemo } from 'react'

const NAVY = '#27407f'
const SUB  = '#6b7fb8'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

const INSTRUMENTS = ['ギター', 'ベース', 'ピアノ', 'バイオリン', 'フルート', '三味線', '琴', 'キック', 'スネア', 'ハイハット']

// 楽器名の表記ゆれ（日本語、英語、大文字小文字）を同じものとして扱う
const INSTRUMENT_ALIASES = {
  'ギター': ['ギター', 'guitar'],
  'ベース': ['ベース', 'bass'],
  'ピアノ': ['ピアノ', 'piano'],
  'キック': ['キック', 'kick'],
  'スネア': ['スネア', 'snare'],
  'ハイハット': ['ハイハット', 'hihat', 'hi-hat'],
  'バイオリン': ['バイオリン', 'ヴァイオリン', 'violin'],
  'フルート': ['フルート', 'flute'],
  '三味線': ['三味線', 'しゃみせん', 'shamisen'],
  '琴': ['琴', 'こと', 'koto'],
}

export function matchesInstrument(threadInstrument, label) {
  if (!threadInstrument) return false
  const v = String(threadInstrument).toLowerCase().replace(/[\s_]/g, '')
  return (INSTRUMENT_ALIASES[label] || [label.toLowerCase()])
    .some((a) => v === a.replace(/[\s_]/g, ''))
}

const chip = {
  background: 'rgba(255,255,255,0.8)',
  color: '#4a78d4',
  border: '1px solid rgba(127,178,255,0.35)',
  borderRadius: 999,
  padding: '6px 12px',
  fontSize: 12,
  fontWeight: 800,
}

export default function QuickTags({
  threads = [],
  todayTheme = '',
  onPick,
  activeInstrument = '',
  onPickInstrument = () => {},
  limit = 8,
}) {
  const themeTag = todayTheme.toLowerCase()

  // 使われているタグを、回数の多い順に数える
  const { popular, themeCount } = useMemo(() => {
    const count = {}
    threads.forEach((t) => (t.tags || []).forEach((tag) => {
      count[tag] = (count[tag] || 0) + 1
    }))
    const list = Object.entries(count)
      .filter(([tag]) => tag !== '今日のお題' && tag !== themeTag)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limit)
    return { popular: list, themeCount: count[themeTag] || 0 }
  }, [threads, themeTag, limit])

  return (
    <div className="mb-5 space-y-4">

      {todayTheme && (
        <div>
          <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>今日のお題</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onPick('#' + todayTheme)}
              className="rounded-full px-4 py-2 text-sm font-black text-white"
              style={{ background: 'linear-gradient(135deg, #ff9eb8, #ffb27a)', ...NUNITO }}
            >
              「{todayTheme}」{themeCount > 0 ? `（${themeCount}件）` : ''}
            </button>
            <button onClick={() => onPick('#今日のお題')} style={chip}>
              お題の投稿をすべて見る
            </button>
          </div>
        </div>
      )}

      {popular.length > 0 && (
        <div>
          <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>よく使われているタグ</p>
          <div className="flex flex-wrap gap-2">
            {popular.map(([tag, n]) => (
              <button key={tag} onClick={() => onPick('#' + tag)} style={chip}>
                #{tag} <span style={{ color: '#9aa5c4', fontWeight: 700 }}>{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>楽器から探す</p>
        <div className="flex flex-wrap gap-2">
          {INSTRUMENTS.map((name) => {
            const on = activeInstrument === name
            return (
              <button
                key={name}
                onClick={() => onPickInstrument(on ? '' : name)}
                style={{
                  ...chip,
                  background: on ? 'linear-gradient(135deg, #7fb2ff, #a58bff)' : chip.background,
                  color: on ? 'white' : chip.color,
                }}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>

    </div>
  )
}