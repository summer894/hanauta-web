import { useState } from 'react'
import LineIcon from './LineIcon'

const NAVY   = '#27407f'
const SUB    = '#6b7fb8'
const ACCENT = 'linear-gradient(135deg, #7fb2ff, #a58bff)'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

const STEPS = [
  { icon: 'note',    title: '聴く',   text: 'みんなの鼻歌から生まれたセッションを、登録なしで聴けます' },
  { icon: 'sparkle', title: '登録',   text: '気に入ったら、無料でアカウントを作れます' },
  { icon: 'mic',     title: '参加',   text: '鼻歌を録音して、好きな楽器の音にして、セッションに重ねよう' },
]

export default function WelcomeGuide({ onLogin }) {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem('welcomeHidden') === '1' } catch { return false }
  })
  if (hidden) return null

  function close() {
    setHidden(true)
    try { localStorage.setItem('welcomeHidden', '1') } catch {}
  }

  return (
    <div
      className="mx-4 mt-3 p-4"
      style={{
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1px solid rgba(255,255,255,0.9)',
        borderRadius: 22,
        boxShadow: '0 4px 20px rgba(90,110,200,0.15)',
      }}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-black" style={{ color: NAVY, ...NUNITO }}>
            鼻歌で、みんなと曲をつくろう
          </p>
          <p className="text-[11px]" style={{ color: SUB }}>
            歌った鼻歌が、ギターやピアノの音になります
          </p>
        </div>
        <button onClick={close} aria-label="閉じる" className="px-1 text-lg" style={{ color: '#9aa5c4' }}>✕</button>
      </div>

      <div className="space-y-2">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full"
              style={{ background: 'rgba(127,178,255,0.18)' }}
            >
              <LineIcon name={s.icon} size={18} color="#4a78d4" />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: NAVY }}>
              <span className="font-black">{i + 1}. {s.title}　</span>
              <span style={{ color: SUB }}>{s.text}</span>
            </p>
          </div>
        ))}
      </div>

      <button
        onClick={onLogin}
        className="mt-3 w-full rounded-full py-2.5 text-sm font-black text-white"
        style={{ background: ACCENT, ...NUNITO }}
      >
        ログイン / 登録
      </button>
    </div>
  )
}