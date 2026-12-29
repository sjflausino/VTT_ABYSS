import React, { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';

interface ChatProps {
  activeTab: 'activity' | 'combat';
  onOpenDiceRoller?: () => void;
}

const Chat: React.FC<ChatProps> = ({ activeTab, onOpenDiceRoller }) => {
  const socket = useGameStore((state) => state.socket);
  const investigators = useGameStore((state) => state.investigators);
  const messages = useChatStore((state) => state.messages);
  const { currentUser } = useAuthStore();
  const [input, setInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    } else if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  // Garante rolagem para o fim imediata na montagem e na troca de abas
  useEffect(() => {
    scrollToBottom('auto');
  }, [activeTab]);

  // Rola para a mensagem mais recente sempre que o histórico for atualizado
  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages.length]);

  const assignedInvestigator = currentUser?.assignedInvestigatorId
    ? investigators.find((i) => i.id === currentUser.assignedInvestigatorId)
    : null;

  const senderName = currentUser?.role === 'keeper'
    ? 'Guardião'
    : (assignedInvestigator ? assignedInvestigator.name : (currentUser?.username || 'Investigador'));

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !socket) return;

    const lower = trimmed.toLowerCase();
    const isRollCommand = lower.startsWith('/roll') || lower.startsWith('/r');

    if (isRollCommand) {
      const formula = trimmed.replace(/^\/roll\s*|^\/r\s*/i, '').trim();

      let content = '';
      if (!formula) {
        // Rolo padrão d100
        const value = Math.floor(Math.random() * 100) + 1;
        content = `Rolou d100: ${value}`;
      } else {
        const match = formula.match(/^(\d+)?d(\d+)([+-]\d+)?$/i);
        if (match) {
          const count = parseInt(match[1] || '1', 10);
          const sides = parseInt(match[2], 10);
          const modifier = match[3] ? parseInt(match[3], 10) : 0;

          let sum = 0;
          const rolls: number[] = [];
          for (let i = 0; i < count; i++) {
            const val = Math.floor(Math.random() * sides) + 1;
            rolls.push(val);
            sum += val;
          }
          const total = sum + modifier;
          const modStr = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
          content = `Rolou ${count}d${sides}${modStr}: [${rolls.join(', ')}] = ${total}`;
        } else {
          // Checa se é teste de perícia alvo
          const target = parseInt(formula, 10);
          if (!isNaN(target)) {
            const roll = Math.floor(Math.random() * 100) + 1;
            let outcome = 'Falha';
            if (roll === 1) outcome = 'Sucesso Crítico!';
            else if (roll >= 96 && (target < 50 || roll === 100)) outcome = 'Desastre (Fumble)!';
            else if (roll <= Math.floor(target / 5)) outcome = 'Sucesso Extremo (1/5)';
            else if (roll <= Math.floor(target / 2)) outcome = 'Sucesso Difícil (1/2)';
            else if (roll <= target) outcome = 'Sucesso Regular';

            content = `Teste de Perícia (${target}%): Rolou ${roll} — ${outcome}`;
          } else {
            content = `Rolou: ${formula}`;
          }
        }
      }

      socket.emit('chat:message', {
        id: crypto.randomUUID(),
        sender: senderName,
        content,
        isRoll: true,
        timestamp: Date.now(),
      });
      setInput('');
      return;
    }

    const newMsg = {
      id: crypto.randomUUID(),
      sender: senderName,
      content: trimmed,
      isRoll: false,
      timestamp: Date.now(),
    };

    socket.emit('chat:message', newMsg);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full p-4">
      {/* Indicadores Visuais de Aba */}
      <div className="flex space-x-4 border-b border-[#2a302c] mb-4 pb-2">
        <span className={`text-sm font-medium transition-colors ${activeTab === 'activity' ? 'text-[#d0d8d2]' : 'text-[#5a6b61]'}`}>
          Activity
        </span>
        <span className={`text-sm font-medium transition-colors ${activeTab === 'combat' ? 'text-[#d0d8d2]' : 'text-[#5a6b61]'}`}>
          Combat
        </span>
      </div>
      
      <h3 className="text-xs uppercase tracking-wider text-[#5a6b61] mb-4">
        {activeTab === 'activity' ? 'Session Log' : 'Combat Tracker'}
      </h3>
      
      {/* CONTEÚDO DINÂMICO */}
      {activeTab === 'activity' ? (
        <>
          <div ref={messagesContainerRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {messages.map((msg) => (
              <div key={msg.id} className="text-sm">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-semibold text-[#8a9990]">{msg.sender}</span>
                  <span className="text-[10px] text-[#4a5b51]">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className={`p-2 rounded border ${
                  msg.isRoll 
                    ? 'bg-[#16201a] border-[#25362a] text-[#86a68f]' 
                    : 'border-transparent text-[#b0bbb2]'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="mt-2 pt-2 border-t border-[#1e2723] flex items-center justify-between text-[11px] text-[#5a6b61]">
            <div className="flex items-center gap-1.5 truncate">
              <span>Falando como:</span>
              <strong className={currentUser?.role === 'keeper' ? 'text-amber-300 font-semibold' : 'text-emerald-300 font-semibold'}>
                {currentUser?.role === 'keeper' ? '👑 Guardião' : `👤 ${senderName}`}
              </strong>
            </div>
            {assignedInvestigator && (
              <span className="text-[10px] bg-[#16201a] text-[#86a68f] px-1.5 py-0.2 rounded border border-[#25362a]">
                Ficha ativa
              </span>
            )}
          </div>

          <form onSubmit={sendMessage} className="mt-1 shrink-0 flex items-center gap-2">
            <input
              type="text"
              className="flex-1 bg-[#0d1110] border border-[#2a302c] rounded p-2 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#4a5b51] placeholder-[#4a5b51]"
              placeholder="Mensagem para a mesa ou /r 1d100..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            {onOpenDiceRoller && (
              <button
                type="button"
                onClick={onOpenDiceRoller}
                className="p-2 bg-[#16201a] border border-[#25362a] text-[#86a68f] hover:text-[#d0d8d2] hover:bg-[#25362a] rounded transition-colors"
                title="Abrir Rolo de Dados (R)"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 21.5 7.5 21.5 16.5 12 22 2.5 16.5 2.5 7.5 12 2" />
                  <polygon points="12 2 17 12 12 22 7 12 12 2" />
                </svg>
              </button>
            )}
          </form>
        </>
      ) : (
        /* Placeholder da visualização de combate */
        <div className="flex-1 flex flex-col items-center justify-center text-[#4a5b51] italic text-xs gap-3">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
            <path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M8.5 8.5L10 10"/>
          </svg>
          <p>No active combat encounters.</p>
        </div>
      )}
    </div>
  );
};

export default Chat;