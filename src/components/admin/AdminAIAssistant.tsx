import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, RefreshCw, AlertTriangle, ShieldCheck, FileText, Scale } from 'lucide-react';
import { Team, Arbitrator, HearingMatchup } from '../../types';

interface AdminAIAssistantProps {
  teams: Team[];
  arbitrators: Arbitrator[];
  matchups: HearingMatchup[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AdminAIAssistant: React.FC<AdminAIAssistantProps> = ({
  teams,
  arbitrators,
  matchups,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `👋 **Welcome to the Pre-Moot AI Tournament Director Assistant.**\n\nI am equipped with the complete 2027 Handbook, ICDR International Arbitration Rules, CISG provisions, and IBA Guidelines on Conflicts of Interest. Ask me anything about tribunal recusals, Rule 38 score disparities (≥15 pt gap), document generation, or hearing overrides.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickPrompts = [
    'Rule 38 score gap (≥15 pts) protocol',
    'Arbitrator conflict check (IBA Guidelines)',
    'Step B3 payment 3-tier rules',
    'Draft urgent notice: room reassignment',
    'Rule 21 invented facts penalty',
    'Malaysia Visa letter requirements'
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          context: {
            totalTeams: teams.length,
            totalArbitrators: arbitrators.length,
            totalMatchups: matchups.length,
            liveMatchups: matchups.filter((m) => m.status === 'Live Hearing').length,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'No response returned from tournament server.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn('Fallback response triggered:', err);
      // Instant intelligent fallback
      let fallbackText = `🏛️ **Pre-Moot Tournament Directorate Notice:**\n\n`;
      if (query.toLowerCase().includes('recus') || query.toLowerCase().includes('conflict')) {
        fallbackText += `Under **Rule 36 & IBA Guidelines on Conflicts of Interest in International Arbitration**, arbitrators must disclose any professional or alumni ties to competing teams. Use the **Master Overrides & Recusals** tab on this rail to execute an immediate recusal and substitute the spare arbitrator.`;
      } else if (query.toLowerCase().includes('15') || query.toLowerCase().includes('score')) {
        fallbackText += `Under **Rule 38**, when oralist score disparity between arbitrators reaches or exceeds 15 points on the 50–100 scale, the Presiding Chair is summoned for an immediate 5-minute tribunal caucus to verify factual consistency and confirm whether Rule 21 (invented facts) deductions were applied.`;
      } else if (query.toLowerCase().includes('payment') || query.toLowerCase().includes('tier')) {
        fallbackText += `**Step B3 3-Tier Policy:**\n• Tier 1 (≥HK$780): Paid in Full.\n• Tier 2 (HK$720–779): Shortfall recorded as bank/PayPal fee; team is accredited.\n• Tier 3 (<HK$720): Partial payment; portal remains locked until balance is settled.`;
      } else {
        fallbackText += `Under the official Handbook, hearings proceed under ICDR Rules & CISG. For live overrides or document customization, navigate across the tabs above.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950 text-black dark:text-white">
      {/* Rail Subheader */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-xs">
            AI
          </div>
          <div>
            <div className="text-xs font-bold leading-tight">Tournament AI Copilot</div>
            <div className="text-[10px] text-neutral-500 font-mono">Gemini 3.8 &bull; Rules 1–52 Engine</div>
          </div>
        </div>
        <button
          onClick={() => setMessages([messages[0]])}
          title="Clear chat history"
          className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded text-neutral-500 text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Prompt Chips */}
      <div className="p-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5 overflow-x-auto text-[10px]">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p)}
            className="whitespace-nowrap px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white text-neutral-700 dark:text-neutral-300 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs leading-relaxed">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div className="text-[9px] font-mono text-neutral-400 mb-0.5">
              {m.sender === 'user' ? 'Admin on Duty' : 'Pre-Moot AI'} &bull; {m.timestamp}
            </div>
            <div
              className={`p-3 rounded-lg max-w-[90%] whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-black text-white dark:bg-white dark:text-black font-medium'
                  : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-neutral-500 italic p-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>Consulting Pre-Moot Rulebook &amp; Arbitral Guidelines...</span>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask about rules, recusals, score disparities..."
            className="flex-1 text-xs px-3 py-2 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900 text-black dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="px-3 py-2 bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black dark:hover:bg-neutral-200 rounded text-xs font-bold transition-colors disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
