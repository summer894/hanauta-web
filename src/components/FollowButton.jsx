import { useEffect, useState } from 'react'
import { followUser, unfollowUser, getFollowInfo } from '../api'

const NAVY   = '#27407f'
const SUB    = '#6b7fb8'
const ACCENT = 'linear-gradient(135deg, #7fb2ff, #a58bff)'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

// userId: 表示する相手のID / me: ログイン中のユーザー(無ければ null)
// onNeedLogin: ログインしていない人が押したとき / onOpenList: 'followers' か 'following'
export default function FollowButton({ userId, me, onNeedLogin, onOpenList, compact = false }) {
  const [info, setInfo] = useState({ followers: 0, following: 0, isFollowing: false })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    getFollowInfo(userId)
      .then(d => { if (alive) setInfo(d) })
      .catch(e => console.error('follow-info failed', e))
    return () => { alive = false }
  }, [userId, me?.id])

  async function toggle() {
    if (!me) { onNeedLogin?.(); return }
    if (busy) return
    setBusy(true)
    const was = info.isFollowing
    // 先に画面を変える（速く感じる）
    setInfo(i => ({ ...i, isFollowing: !was, followers: i.followers + (was ? -1 : 1) }))
    try {
      if (was) await unfollowUser(userId)
      else await followUser(userId)
    } catch {
      // 失敗したら戻す
      setInfo(i => ({ ...i, isFollowing: was, followers: i.followers + (was ? 1 : -1) }))
    }
    setBusy(false)
  }

  const isMe = me && String(me.id) === String(userId)

  return (
    <div className="flex items-center gap-4">
      {!compact && (
        <>
          <button onClick={() => onOpenList?.('following')} className="text-center">
            <p className="text-base font-black" style={{ color: NAVY, ...NUNITO }}>{info.following}</p>
            <p className="text-[10px]" style={{ color: SUB }}>フォロー中</p>
          </button>
          <button onClick={() => onOpenList?.('followers')} className="text-center">
            <p className="text-base font-black" style={{ color: NAVY, ...NUNITO }}>{info.followers}</p>
            <p className="text-[10px]" style={{ color: SUB }}>フォロワー</p>
          </button>
        </>
      )}

      {!isMe && (
        <button
          onClick={toggle}
          disabled={busy}
          className="rounded-full px-5 py-2 text-xs font-black"
          style={info.isFollowing
            ? { background: 'rgba(255,255,255,0.85)', color: NAVY, border: '1px solid #c9d3f0', ...NUNITO }
            : { background: ACCENT, color: '#fff', ...NUNITO }}
        >
          {info.isFollowing ? 'フォロー中' : 'フォローする'}
        </button>
      )}
    </div>
  )
}