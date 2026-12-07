import { useEffect, useState } from 'react'
import { getFollowers, getFollowing } from '../api'

const NAVY = '#27407f'
const SUB  = '#6b7fb8'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

// kind: 'followers' か 'following' / onOpenUser: 人を押したとき(後で繋ぐ)
export default function FollowList({ userId, kind, onBack, onOpenUser }) {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setList(null); setError('')
    const f = kind === 'followers' ? getFollowers : getFollowing
    f(userId).then(setList).catch(() => setError('読み込めませんでした'))
  }, [userId, kind])

  return (
    <div className="px-4 pb-40 pt-3">
      <button onClick={onBack} className="mb-3 text-xs font-bold" style={{ color: SUB }}>← もどる</button>
      <p className="mb-3 text-sm font-black" style={{ color: NAVY, ...NUNITO }}>
        {kind === 'followers' ? 'フォロワー' : 'フォロー中'}
      </p>

      {error && <p className="text-xs" style={{ color: '#d46a6a' }}>{error}</p>}
      {!error && list === null && <p className="text-xs" style={{ color: SUB }}>読み込み中…</p>}
      {list && list.length === 0 && (
        <p className="text-xs" style={{ color: SUB }}>
          {kind === 'followers' ? 'まだフォロワーはいません' : 'まだ誰もフォローしていません'}
        </p>
      )}

      <div className="space-y-2">
        {list?.map(u => (
          <button
            key={u.id}
            onClick={() => onOpenUser?.(u)}
            className="flex w-full items-center gap-3 rounded-2xl p-3 text-left"
            style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(255,255,255,0.9)' }}
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-black text-white"
              style={{ background: 'linear-gradient(135deg, #7fb2ff, #a58bff)' }}
            >
              {(u.username || '?').slice(0, 1)}
            </div>
            <span className="text-sm font-bold" style={{ color: NAVY }}>{u.username}</span>
          </button>
        ))}
      </div>
    </div>
  )
}