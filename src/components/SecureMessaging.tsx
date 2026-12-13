import React, { useState, useEffect, useRef } from 'react';
import { Role } from '../types';
import {
  ChatMessage,
  OFFICIAL_CHANNELS,
  INITIAL_MESSAGES,
} from '../services/chatService';
import {
  Send,
  Search,
  Volume2,
  VolumeX,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Gavel,
  Users,
  Video,
  MessageSquare,
} from 'lucide-react';

interface SecureMessagingProps {
  activeRole: Role;
  currentUserId?: string;
  currentUserName?: string;
}

const CHAT_STORAGE_KEY = 'apac_chat_messages_v2';

export const SecureMessaging: React.FC<SecureMessagingProps> = ({
  activeRole,
  currentUserId = 'user-current',
  currentUserName,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const [activeChannelId, setActiveChannelId] = useState<string>('ch-oc-broadcasts');
  const [newMessageText, setNewMessageText] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannelId]);

  const accessibleChannels = OFFICIAL_CHANNELS.filter((ch) =>
    ch.allowedRoles.includes(activeRole)
  );

  const activeChannel =
    OFFICIAL_CHANNELS.find((c) => c.id === activeChannelId) || accessibleChannels[0];

  useEffect(() => {
    if (activeChannel && !activeChannel.allowedRoles.includes(activeRole)) {
      if (accessibleChannels.length > 0) {
        setActiveChannelId(accessibleChannels[0].id);
      }
    }
  }, [activeRole, activeChannel, accessibleChannels]);

  const channelMessages = messages.filter((m) => m.channelId === activeChannel?.id);

  const filteredMessages = channelMessages.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.content.toLowerCase().includes(q) ||
      m.senderName.toLowerCase().includes(q) ||
      (m.senderInstitution && m.senderInstitution.toLowerCase().includes(q))
    );
  });

  const roleLabels: Record<Role, string> = {
    admin: 'Organising Committee',
    arbitrator: 'Arbitrator',
    team: 'University Team',
    'zoom-manager': 'Zoom Manager',
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessageText.trim() || !activeChannel) return;

    const defaultNames: Record<Role, string> = {
      admin: currentUserName || 'Organising Committee',
      arbitrator: currentUserName || 'Arbitrator',
      team: currentUserName || 'University Team Representative',
      'zoom-manager': currentUserName || 'Zoom Manager',
    };

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: activeChannel.id,
      senderId: currentUserId,
      senderName: defaultNames[activeRole],
      senderRole: activeRole,
      senderInstitution: roleLabels[activeRole],
      content: newMessageText.trim(),
      timestamp: new Date().toISOString(),
      isUrgent,
    };

    setMessages((prev) => [...prev, msg]);
    setNewMessageText('');
    setIsUrgent(false);
  };

  const handleResetDemo = () => {
    setMessages(INITIAL_MESSAGES);
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(INITIAL_MESSAGES));
  };

  const getRoleIcon = (role: Role) => {
    switch (role) {
      case 'admin':
        return <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />;
      case 'arbitrator':
        return <Gavel className="w-3.5 h-3.5 text-neutral-700" />;
      case 'team':
        return <Users className="w-3.5 h-3.5 text-neutral-700" />;
      case 'zoom-manager':
        return <Video className="w-3.5 h-3.5 text-neutral-700" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 bg-white text-neutral-950">
      <div className="border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
            Communications & Official Channels
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Role-scoped messaging channels operated by the Organising Committee.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-neutral-600">
          <span>Active Role:</span>
          <strong className="text-neutral-950">{roleLabels[activeRole]}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 border border-neutral-200 rounded-lg overflow-hidden bg-white min-h-[600px]">
        {/* Left Sidebar: Channels */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-200 bg-neutral-50 flex flex-col">
          <div className="px-4 py-3 border-b border-neutral-200 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-700">
              Official Channels ({accessibleChannels.length})
            </span>
            <button
              onClick={handleResetDemo}
              className="text-[11px] font-mono text-neutral-600 hover:text-neutral-950 flex items-center gap-1"
              title="Reset sample messages"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>

          <div className="divide-y divide-neutral-200 flex-1 overflow-y-auto">
            {accessibleChannels.map((ch) => {
              const isSelected = activeChannel?.id === ch.id;
              const count = messages.filter((m) => m.channelId === ch.id).length;
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannelId(ch.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors ${
                    isSelected
                      ? 'bg-white text-neutral-950 font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm truncate">{ch.name}</span>
                    <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                      {count}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 line-clamp-2 mt-1 font-normal">
                    {ch.description}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Pane: Messages */}
        <section className="lg:col-span-8 flex flex-col bg-white">
          {activeChannel && (
            <>
              <div className="px-5 py-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold font-serif text-neutral-950">
                    {activeChannel.name}
                  </h2>
                  <p className="text-xs text-neutral-600 mt-0.5">{activeChannel.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search messages..."
                      className="pl-8 pr-3 py-1.5 text-xs border border-neutral-300 rounded-md bg-white text-neutral-900 focus:outline-none focus:border-neutral-950 w-44 sm:w-52"
                    />
                  </div>
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-2 rounded-md border border-neutral-300 text-neutral-600 hover:text-neutral-950"
                    title={soundEnabled ? 'Mute sound' : 'Enable sound'}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
                {filteredMessages.length === 0 ? (
                  <div className="py-16 text-center text-sm text-neutral-500 space-y-2">
                    <MessageSquare className="w-6 h-6 mx-auto text-neutral-400" />
                    <p>No messages in this channel yet.</p>
                  </div>
                ) : (
                  filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-4 rounded-lg border ${
                        msg.isUrgent
                          ? 'border-neutral-950 bg-neutral-50'
                          : 'border-neutral-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          {getRoleIcon(msg.senderRole)}
                          <span className="text-xs font-bold text-neutral-950 truncate">
                            {msg.senderName}
                          </span>
                          <span className="text-[11px] text-neutral-500">·</span>
                          <span className="text-[11px] text-neutral-600 truncate">
                            {msg.senderInstitution || roleLabels[msg.senderRole]}
                          </span>
                          {msg.isUrgent && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase text-red-700">
                              <AlertTriangle className="w-3 h-3" /> Urgent
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-neutral-500 shrink-0 tabular-nums">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-neutral-200 bg-neutral-50 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                    placeholder={`Post a message to ${activeChannel.name}...`}
                    className="flex-1 px-3 py-2 text-sm bg-white border border-neutral-300 rounded-md text-neutral-950 focus:outline-none focus:border-neutral-950"
                  />
                  <button
                    type="submit"
                    disabled={!newMessageText.trim()}
                    className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs text-neutral-600">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isUrgent}
                      onChange={(e) => setIsUrgent(e.target.checked)}
                      className="rounded border-neutral-400"
                    />
                    <span>Flag as urgent notice</span>
                  </label>
                  <span className="text-[11px] text-neutral-500">
                    Visible only to authorised participants of this channel.
                  </span>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
