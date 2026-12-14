import { useEffect, useState } from 'react'
import { getNotifSettings, saveNotifSettings } from '../api'

const NAVY   = '#27407f'
const SUB    = '#6b7fb8'
const ACCENT = 'linear-gradient(135deg, #7fb2ff, #a58bff)'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

const GLASS = {
  background: 'rgba(255,255,255,0.78)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 4px 20px rgba(90,110,200,0.12)',
  borderRadius: 22,
}

const INSTRUMENTS = [
  { id: 'guitar', name: 'ギター' },
  { id: 'bass',   name: 'ベース' },
  { id: 'piano',  name: 'ピアノ' },
  { id: 'kick',   name: 'キック' },
  { id: 'snare',  name: 'スネア' },
  { id: 'hihat',  name: 'ハイハット' },
  { id: 'violin',   name: 'バイオリン' },
  { id: 'flute',    name: 'フルート' },
  { id: 'shamisen', name: '三味線' },
  { id: 'koto',     name: '琴' },
]

const NOTIF_ITEMS = [
  { key: 'part',    label: 'セッションへの参加', sub: 'あなたのスレッドに、誰かがパートで参加したとき' },
  { key: 'like',    label: 'いいね',             sub: 'あなたのパートに、いいねがついたとき' },
  { key: 'comment', label: 'コメント',           sub: 'あなたのスレッドに、コメントがついたとき' },
]

function Toggle({ on, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="relative h-7 w-12 flex-shrink-0 rounded-full transition"
      style={{ background: on ? ACCENT : '#cfd6ea' }}
    >
      <span
        className="absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all"
        style={{ left: on ? 22 : 2, boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }}
      />
    </button>
  )
}

export default function SettingsPage({ user, onBack }) {
  const [settings, setSettings] = useState(null)
  const [error, setError]       = useState('')
  const [defInst, setDefInst]   = useState(() => {
    try { return localStorage.getItem('defaultInstrument') || '' } catch { return '' }
  })

  useEffect(() => {
    async function load() {
      try {
        const r = await getNotifSettings()
        setSettings(r.settings)
      } catch {
        setError('通知の設定を取得できませんでした')
      }
    }
    load()
  }, [])

  async function toggle(key, value) {
    const before = settings
    const next = { ...settings, [key]: value }
    setSettings(next)
    setError('')
    try {
      await saveNotifSettings(next)
    } catch {
      setSettings(before)
      setError('保存できませんでした。もう一度試してください')
    }
  }

  function chooseInstrument(id) {
    setDefInst(id)
    try {
      if (id) localStorage.setItem('defaultInstrument', id)
      else localStorage.removeItem('defaultInstrument')
    } catch {}
  }

  return (
    <div className="px-4 pb-32 pt-5">

      <div className="mb-5 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: 'rgba(255,255,255,0.8)', color: '#4a78d4' }}
          aria-label="戻る"
        >
          ←
        </button>
        <h2 className="text-2xl font-black" style={{ color: NAVY, ...NUNITO }}>設定</h2>
      </div>

      {error && (
        <div
          className="mb-4 rounded-xl px-4 py-2 text-xs font-semibold"
          style={{ background: 'rgba(255,111,168,0.12)', color: '#e0457f' }}
        >
          {error}
        </div>
      )}

      {/* 通知 */}
      <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>通知</p>
      <div className="mb-6" style={GLASS}>
        {NOTIF_ITEMS.map((it, i) => (
          <div
            key={it.key}
            className="flex items-center gap-3 px-4 py-3.5"
            style={{ borderTop: i === 0 ? 'none' : '1px solid rgba(127,140,200,0.15)' }}
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold" style={{ color: NAVY }}>{it.label}</p>
              <p className="text-[11px]" style={{ color: '#8c98bd' }}>{it.sub}</p>
            </div>
            {settings ? (
              <Toggle on={settings[it.key] !== false} onChange={(v) => toggle(it.key, v)} />
            ) : (
              <span className="text-[11px]" style={{ color: '#9aa5c4' }}>…</span>
            )}
          </div>
        ))}
      </div>

      {/* 既定の楽器 */}
      <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>録音</p>
      <div className="mb-6 p-4" style={GLASS}>
        <p className="mb-1 text-sm font-bold" style={{ color: NAVY }}>既定の楽器</p>
        <p className="mb-3 text-[11px]" style={{ color: '#8c98bd' }}>
          録音画面で、最初から選ばれている楽器です（この端末だけの設定）
        </p>
        <div className="grid grid-cols-3 gap-2">
          {INSTRUMENTS.map((inst) => {
            const on = defInst === inst.id
            return (
              <button
                key={inst.id}
                onClick={() => chooseInstrument(on ? '' : inst.id)}
                className="rounded-full py-2 text-xs font-black transition"
                style={{
                  background: on ? ACCENT : 'rgba(255,255,255,0.8)',
                  color: on ? 'white' : '#5d6e9e',
                  border: on ? 'none' : '1px solid rgba(127,178,255,0.3)',
                  ...NUNITO,
                }}
              >
                {inst.name}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[11px]" style={{ color: '#9aa5c4' }}>
          もう一度押すと、設定を外せます
        </p>
      </div>

      {/* アカウント */}
      <p className="mb-2 px-1 text-xs font-black" style={{ color: SUB }}>アカウント</p>
      <div className="p-4" style={GLASS}>
        <p className="text-[11px]" style={{ color: '#8c98bd' }}>ユーザー名</p>
        <p className="mb-2 text-sm font-bold" style={{ color: NAVY }}>{user.name}</p>
        {user.email && (
          <>
            <p className="text-[11px]" style={{ color: '#8c98bd' }}>メールアドレス</p>
            <p className="text-sm font-bold" style={{ color: NAVY }}>{user.email}</p>
          </>
        )}
      </div>
    </div>
  )
}