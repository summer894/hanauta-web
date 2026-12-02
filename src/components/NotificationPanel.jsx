import { useEffect, useState } from 'react'
import UserAvatar from './UserAvatar'
import { getNotifications, markNotificationsRead } from '../api'

const NAVY   = '#27407f'
const SUB    = '#6b7fb8'
const NUNITO = { fontFamily: "'Nunito', sans-serif" }

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000
  if (diff < 60)    return 'たった今'
  if (diff < 3600)  return `${Math.floor(diff / 60)}分前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}時間前`
  return `${Math.floor(diff / 86400)}日前`
}

function message(n) {
  if (n.type === 'part')    return `があなたのセッション「${n.thread_title}」に、${n.detail || ''}で参加しました`
  if (n.type === 'like')    return `があなたの${n.detail || ''}のパートに、いいねしました`
  if (n.type === 'comment') return `が「${n.thread_title}」にコメントしました：「${n.detail || ''}」`
  return ''
}

export default function NotificationPanel({ onClose, onOpenThread, onRead }) {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed]   = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const r = await getNotifications()
        setItems(r.items)
      } catch {
        setFailed(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const unread = items.filter((n) => n.unread).length

  async function readAll() {
    try {
      await markNotificationsRead()
      setItems((p) => p.map((n) => ({ ...n, unread: false })))
      onRead && onRead()
    } catch {}
  }

  return (
    <div
      className="fixed inset-0"
      style={{ zIndex: 60, background: 'rgba(39,64,127,0.25)' }}
      onClick={onClose}
    >
      <div
        className="mx-auto mt-16 max-w-md p-4"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'calc(100% - 32px)',
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: '1px solid rgba(255,255,255,0.9)',
          borderRadius: 24,
          boxShadow: '0 12px 40px rgba(90,110,200,0.3)',
          maxHeight: '75vh',
          overflowY: 'auto',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-base font-black" style={{ color: NAVY, ...NUNITO }}>
            通知{unread > 0 && `（${unread}）`}
          </p>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button onClick={readAll} className="text-xs font-bold" style={{ color: '#4a78d4' }}>
                すべて既読
              </button>
            )}
            <button onClick={onClose} className="px-2 text-lg" style={{ color: '#9aa5c4' }}>✕</button>
          </div>
        </div>

        {loading && <p className="py-8 text-center text-xs" style={{ color: SUB }}>読み込み中...</p>}
        {failed && <p className="py-8 text-center text-xs" style={{ color: '#e0457f' }}>通知を取得できませんでした</p>}

        {!loading && !failed && items.length === 0 && (
          <p className="py-8 text-center text-xs" style={{ color: SUB }}>
            まだ通知はありません。セッションに参加してもらうと、ここに届きます
          </p>
        )}

        <div className="space-y-2">
          {items.map((n, i) => (
            <button
              key={n.id}
              onClick={() => {
                const num = Number(String(n.id).split('-')[1])
                const focus = (n.type === 'comment' || n.type === 'part') && Number.isFinite(num)
                  ? { kind: n.type, id: num }
                  : null
                onOpenThread && onOpenThread(
                  { id: n.thread_id, title: n.thread_title },
                  n.type === 'comment' ? 'コメント' : 'パート',
                  focus
                )
                onClose()
              }}
              className="flex w-full items-start gap-3 rounded-2xl p-3 text-left"
              style={{ background: n.unread ? 'rgba(127,178,255,0.16)' : 'rgba(255,255,255,0.6)' }}
            >
              <UserAvatar name={n.actor} index={i} size={36} />
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-relaxed" style={{ color: NAVY }}>
                  <span className="font-black">{n.actor}</span>{message(n)}
                </p>
                <p className="mt-0.5 text-[10px]" style={{ color: SUB }}>{timeAgo(n.created_at)}</p>
              </div>
              {n.unread && (
                <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full" style={{ background: '#ff6fa8' }} />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}