import React, { useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { AiResponse } from '../components/AiResponse'
import { EmptyState } from '../components/ui/EmptyState'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Como melhorar o SEO do meu título?',
  'Quais fatores mais afetam a margem de lucro?',
  'Como interpretar o Score de Oportunidade?',
  'Dicas para reduzir a concorrência no meu nicho',
]

export default function AssistantPage() {
  const [conversationId, setConversationId] = useState<string | undefined>(undefined)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async (text: string) => {
    if (!text.trim() || sending) return
    setError(null)
    const userMsg: ChatMessage = { id: `local-${Date.now()}`, role: 'user', content: text }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setSending(true)
    try {
      const data = await api.post<{ conversationId: string; reply: string }>('/ai/assistant', {
        conversationId,
        message: text,
      })
      setConversationId(data.conversationId)
      setMessages((m) => [...m, { id: `assistant-${Date.now()}`, role: 'assistant', content: data.reply }])
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Erro ao conversar com o assistente.'
      setError(msg)
    } finally {
      setSending(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    send(input)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Assistente de IA</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Converse com o EcomAI sobre seus produtos, anúncios e estratégias. O assistente nunca inventa dados — sempre indica quando está estimando.
        </p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <EmptyState icon="fa-robot" title="Comece uma conversa" description="Pergunte qualquer coisa sobre sua estratégia de vendas." />
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) =>
            m.role === 'assistant' ? (
              <AiResponse key={m.id}>{m.content}</AiResponse>
            ) : (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-xl bg-brand-600 text-white text-sm px-4 py-2.5 whitespace-pre-wrap">{m.content}</div>
              </div>
            )
          )
        )}
        {sending && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <i className="fas fa-circle-notch fa-spin" /> EcomAI está pensando...
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-500 mt-2">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite sua pergunta..."
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
        <button type="submit" disabled={sending || !input.trim()} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm px-5 flex items-center gap-2">
          <i className="fas fa-paper-plane" />
        </button>
      </form>
    </div>
  )
}
