import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { messageApi } from '../services/api'
import { MessageCircle, Send, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

export default function MessagesPage() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const qc = useQueryClient()
  const [selectedConv, setSelectedConv] = useState(null)
  const [newMsg, setNewMsg] = useState('')
  const messagesEndRef = useRef(null)

  const lang = i18n.language

  // محادثات المستخدم
  const { data: conversations = [], isLoading: convsLoading, refetch: refetchConvs } = useQuery({
    queryKey: ['conversations', lang],
    queryFn: () => messageApi.conversations({ lang }).then(r => r.data),
    refetchInterval: 10000,
  })

  // الرسائل داخل المحادثة المحددة
  const { data: thread = [], isLoading: threadLoading, refetch: refetchThread } = useQuery({
    queryKey: ['thread', selectedConv?.partner?.id, selectedConv?.property_id, lang],
    queryFn: () => messageApi.thread(selectedConv.partner.id, selectedConv.property_id, { lang }).then(r => r.data),
    enabled: !!selectedConv,
    refetchInterval: 5000,
  })

  // تمرير تلقائي لأسفل المحادثة
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread])

  // إعادة جلب البيانات عند تغيير اللغة
  useEffect(() => {
    refetchConvs()
    if (selectedConv) refetchThread()
  }, [lang])

  const sendMut = useMutation({
    mutationFn: () => messageApi.send({
      receiver_id: selectedConv.partner.id,
      property_id: selectedConv.property_id || null,
      body: newMsg,
      lang
    }),
    onSuccess: () => {
      setNewMsg('')
      qc.invalidateQueries(['thread', selectedConv.partner.id, selectedConv.property_id, lang])
      qc.invalidateQueries(['conversations', lang])
    },
    onError: () => toast.error(t('common.error')),
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (!newMsg.trim()) return
    sendMut.mutate()
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
          <MessageCircle className="text-primary-500" size={26} /> {t('dashboard.messages')}
        </h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{ height: '70vh' }}>
          <div className="flex h-full">
            {/* قائمة المحادثات */}
            <div className="w-80 flex-shrink-0 border-r border-gray-100 flex flex-col">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 text-sm">{t('dashboard.conversations')}</h3>
              </div>
              <div className="flex-1 overflow-y-auto">
                {convsLoading ? (
                  <div className="flex justify-center p-8">
                    <Loader2 className="animate-spin text-primary-500" />
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="text-center p-8 text-gray-400 text-sm">{t('common.noData')}</div>
                ) : (
                  conversations.map((conv, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedConv(conv)}
                      className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 text-left ${selectedConv?.partner?.id === conv.partner?.id ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''}`}
                    >
                      <div className="relative">
                        <img
                          src={conv.partner?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.partner?.name || '?')}&size=40&background=1B7A3E&color=fff`}
                          alt={conv.partner?.name}
                          className="w-10 h-10 rounded-xl object-cover"
                        />
                        {conv.unread_count > 0 && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{conv.partner?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{conv.last_message?.body || '...'}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* المحادثة */}
            <div className="flex-1 flex flex-col">
              {!selectedConv ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                  <MessageCircle size={48} className="mb-3 text-gray-200" />
                  <p>{t('dashboard.selectConversation')}</p>
                </div>
              ) : (
                <>
                  {/* رأس المحادثة */}
                  <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <img
                      src={selectedConv.partner?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedConv.partner?.name || '?')}&size=36&background=1B7A3E&color=fff`}
                      alt={selectedConv.partner?.name}
                      className="w-9 h-9 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{selectedConv.partner?.name}</p>
                      <p className="text-xs text-gray-400 capitalize">{t(`roles.${selectedConv.partner?.role}`) || selectedConv.partner?.role}</p>
                    </div>
                  </div>

                  {/* الرسائل */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {threadLoading ? (
                      <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary-500" /></div>
                    ) : (
                      thread.map(msg => {
                        const isMe = msg.sender_id === user?.id
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-primary-500 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'}`}>
                              <p>{msg.body}</p>
                              <p className={`text-xs mt-1 ${isMe ? 'text-white/60' : 'text-gray-400'}`}>
                                {new Date(msg.created_at).toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* إدخال رسالة */}
                  <form onSubmit={handleSend} className="p-4 border-t border-gray-100 flex gap-3">
                    <input
                      type="text"
                      value={newMsg}
                      onChange={e => setNewMsg(e.target.value)}
                      placeholder={t('dashboard.writeMessage')}
                      className="input-field flex-1 py-2.5 text-sm"
                    />
                    <button type="submit" disabled={!newMsg.trim() || sendMut.isPending} className="btn-primary p-2.5 aspect-square">
                      {sendMut.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
