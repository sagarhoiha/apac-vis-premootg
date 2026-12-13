import React, { useState } from 'react';
import {
  HearingMatchup,
  Team,
  Arbitrator,
  ZoomRoomPoolItem,
} from '../../types';
import {
  formatCleanHearingPairing,
  resolveHearingZoomInfo,
} from '../../services/platformConfig';
import {
  Video,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Save,
  Clock,
  MapPin,
  MessageSquare,
} from 'lucide-react';

interface ZoomManagerPortalProps {
  matchups: HearingMatchup[];
  setMatchups: React.Dispatch<React.SetStateAction<HearingMatchup[]>>;
  teams: Team[];
  arbitrators: Arbitrator[];
  zoomRooms: ZoomRoomPoolItem[];
  setZoomRooms: React.Dispatch<React.SetStateAction<ZoomRoomPoolItem[]>>;
  onNavigate?: (tab: string) => void;
  embedded?: boolean;
}

export const ZoomManagerPortal: React.FC<ZoomManagerPortalProps> = ({
  matchups,
  setMatchups,
  teams,
  arbitrators,
  zoomRooms,
  setZoomRooms,
  onNavigate,
  embedded = false,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'hearings' | 'pool'>('hearings');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [newRoom, setNewRoom] = useState({
    name: '',
    joinUrl: '',
    meetingId: '',
    passcode: '',
    hostEmail: '',
    breakoutRoomsCount: 5,
    notes: '',
  });

  const showToast = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoom.name.trim() || !newRoom.joinUrl.trim()) return;
    const item: ZoomRoomPoolItem = {
      id: `zoom-pool-${Date.now()}`,
      name: newRoom.name.trim(),
      joinUrl: newRoom.joinUrl.trim(),
      meetingId: newRoom.meetingId.trim(),
      passcode: newRoom.passcode.trim(),
      hostEmail: newRoom.hostEmail.trim() || undefined,
      breakoutRoomsCount: Number(newRoom.breakoutRoomsCount) || 5,
      notes: newRoom.notes.trim() || undefined,
    };
    setZoomRooms((prev) => [...prev, item]);
    setNewRoom({
      name: '',
      joinUrl: '',
      meetingId: '',
      passcode: '',
      hostEmail: '',
      breakoutRoomsCount: 5,
      notes: '',
    });
    showToast(`Added "${item.name}" to Master Zoom Room Pool.`);
  };

  const handleUpdatePoolRoom = (
    roomId: string,
    field: keyof ZoomRoomPoolItem,
    value: string | number
  ) => {
    setZoomRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, [field]: value } : r))
    );
  };

  const handleDeletePoolRoom = (roomId: string) => {
    if (zoomRooms.length <= 1) return;
    setZoomRooms((prev) => prev.filter((r) => r.id !== roomId));
  };

  const handleUpdateHearingZoom = (
    matchupId: string,
    updates: Partial<HearingMatchup>
  ) => {
    setMatchups((prev) =>
      prev.map((m) => (m.id === matchupId ? { ...m, ...updates } : m))
    );
  };

  const handleSelectPoolForHearing = (matchupId: string, roomId: string) => {
    const room = zoomRooms.find((r) => r.id === roomId);
    handleUpdateHearingZoom(matchupId, {
      zoomRoomId: roomId,
      zoomAccountId: room?.name || '',
      virtualRoomUrl: room?.joinUrl || '',
      zoomMeetingId: '',
      zoomPasscode: '',
    });
    showToast('Hearing linked to Master Zoom Room.');
  };

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const inputCls =
    'w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded-md bg-white text-neutral-950 focus:outline-none focus:border-neutral-950';

  return (
    <div
      className={
        embedded
          ? 'space-y-6 bg-white text-neutral-950'
          : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950'
      }
    >
      {!embedded && (
        <div className="border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-500">
              Consolidated Technical Operations
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 mt-1">
              Zoom Manager Portal
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              Manage the Master Zoom Room Pool and assign or override per-hearing Zoom hyperlinks so University Teams and Arbitrators join seamlessly.
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="px-4 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Operations Chat</span>
            </button>
          )}
        </div>
      )}

      {savedNotice && (
        <div className="px-4 py-2.5 rounded-md border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-950">
          {savedNotice}
        </div>
      )}

      {/* Sub-tab switcher */}
      <div className="flex items-center gap-1 p-1 rounded-md bg-neutral-100 border border-neutral-200 self-start w-fit">
        <button
          type="button"
          onClick={() => setActiveSubTab('hearings')}
          className={`px-4 py-1.5 rounded text-xs font-semibold transition-colors ${
            activeSubTab === 'hearings'
              ? 'bg-neutral-950 text-white'
              : 'text-neutral-700 hover:text-neutral-950'
          }`}
        >
          Hearing Zoom Links ({matchups.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('pool')}
          className={`px-4 py-1.5 rounded text-xs font-semibold transition-colors ${
            activeSubTab === 'pool'
              ? 'bg-neutral-950 text-white'
              : 'text-neutral-700 hover:text-neutral-950'
          }`}
        >
          Master Zoom Room Pool ({zoomRooms.length})
        </button>
      </div>

      {/* TAB 1: PER-HEARING HYBRID ASSIGNMENT & OVERRIDES */}
      {activeSubTab === 'hearings' && (
        <div className="space-y-4">
          {matchups.map((m) => {
            const pairing = formatCleanHearingPairing(m, teams);
            const resolved = resolveHearingZoomInfo(m, zoomRooms);
            const arbNames = [
              arbitrators.find((a) => a.id === m.tribunal.presidingArbitratorId)?.name,
              arbitrators.find((a) => a.id === m.tribunal.coArbitrator1Id)?.name,
              arbitrators.find((a) => a.id === m.tribunal.coArbitrator2Id)?.name,
            ]
              .filter(Boolean)
              .join(', ');

            return (
              <div
                key={m.id}
                className="p-5 rounded-lg border border-neutral-200 bg-white space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-neutral-950 text-white text-[11px] font-mono font-semibold">
                      {m.round}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-950">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                      {m.chamberName}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold font-mono text-neutral-950 tabular-nums">
                    <Clock className="w-4 h-4 text-neutral-600" />
                    {m.scheduledTime}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-700">
                  <div>
                    <strong className="text-neutral-950">{pairing.claimantName}</strong>{' '}
                    <span className="text-neutral-500">vs</span>{' '}
                    <strong className="text-neutral-950">{pairing.respondentName}</strong>
                  </div>
                  <div>
                    <span className="text-neutral-500">Arbitrators:</span>{' '}
                    <span className="text-neutral-900">{arbNames || 'Pending'}</span>
                  </div>
                </div>

                {/* Hybrid Controls: Pool Room + Breakout + Direct URL/Passcode Override */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Master Zoom Room
                    </label>
                    <select
                      value={m.zoomRoomId || zoomRooms[0]?.id || ''}
                      onChange={(e) => handleSelectPoolForHearing(m.id, e.target.value)}
                      className={inputCls}
                    >
                      {zoomRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Breakout Room
                    </label>
                    <input
                      type="text"
                      value={m.zoomBreakoutRoom || ''}
                      onChange={(e) =>
                        handleUpdateHearingZoom(m.id, { zoomBreakoutRoom: e.target.value })
                      }
                      placeholder="e.g., Breakout Room 1"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Direct Zoom URL (Override)
                    </label>
                    <input
                      type="url"
                      value={m.virtualRoomUrl || ''}
                      onChange={(e) =>
                        handleUpdateHearingZoom(m.id, { virtualRoomUrl: e.target.value })
                      }
                      placeholder="https://zoom.us/j/..."
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Passcode Override
                    </label>
                    <input
                      type="text"
                      value={m.zoomPasscode ?? resolved.passcode}
                      onChange={(e) =>
                        handleUpdateHearingZoom(m.id, { zoomPasscode: e.target.value })
                      }
                      placeholder="Room passcode"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                  <div className="text-[11px] font-mono text-neutral-600 truncate max-w-xl">
                    Active Join Link: <span className="text-neutral-950">{resolved.joinUrl || 'Not configured'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {resolved.joinUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopy(m.id, resolved.joinUrl)}
                          className="px-3 py-1.5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-medium inline-flex items-center gap-1"
                        >
                          {copiedId === m.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === m.id ? 'Copied' : 'Copy Link'}</span>
                        </button>
                        <a
                          href={resolved.joinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Launch Zoom</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: MASTER ZOOM ROOM POOL */}
      {activeSubTab === 'pool' && (
        <div className="space-y-6">
          <div className="space-y-4">
            {zoomRooms.map((room) => (
              <div
                key={room.id}
                className="p-5 rounded-lg border border-neutral-200 bg-white space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold font-serif text-neutral-950">{room.name}</h3>
                  {zoomRooms.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeletePoolRoom(room.id)}
                      className="text-xs text-neutral-500 hover:text-red-700 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Room / Account Name
                    </label>
                    <input
                      type="text"
                      value={room.name}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'name', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Master Join URL
                    </label>
                    <input
                      type="url"
                      value={room.joinUrl}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'joinUrl', e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Meeting ID
                    </label>
                    <input
                      type="text"
                      value={room.meetingId}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'meetingId', e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Passcode
                    </label>
                    <input
                      type="text"
                      value={room.passcode}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'passcode', e.target.value)}
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Host Email
                    </label>
                    <input
                      type="email"
                      value={room.hostEmail || ''}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'hostEmail', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                      Notes
                    </label>
                    <input
                      type="text"
                      value={room.notes || ''}
                      onChange={(e) => handleUpdatePoolRoom(room.id, 'notes', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Zoom Room to Pool */}
          <form
            onSubmit={handleAddRoom}
            className="p-5 rounded-lg border border-neutral-300 bg-neutral-50 space-y-4"
          >
            <div className="text-sm font-bold font-serif text-neutral-950 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span>Add Zoom Room to Master Pool</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Room Name (e.g., Zoom Room 4)"
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                className={inputCls}
              />
              <input
                type="url"
                required
                placeholder="https://zoom.us/j/..."
                value={newRoom.joinUrl}
                onChange={(e) => setNewRoom({ ...newRoom, joinUrl: e.target.value })}
                className={`${inputCls} md:col-span-2 font-mono`}
              />
              <input
                type="text"
                placeholder="Meeting ID"
                value={newRoom.meetingId}
                onChange={(e) => setNewRoom({ ...newRoom, meetingId: e.target.value })}
                className={`${inputCls} font-mono`}
              />
              <input
                type="text"
                placeholder="Passcode"
                value={newRoom.passcode}
                onChange={(e) => setNewRoom({ ...newRoom, passcode: e.target.value })}
                className={`${inputCls} font-mono`}
              />
              <input
                type="email"
                placeholder="Host Email (optional)"
                value={newRoom.hostEmail}
                onChange={(e) => setNewRoom({ ...newRoom, hostEmail: e.target.value })}
                className={inputCls}
              />
              <input
                type="text"
                placeholder="Notes"
                value={newRoom.notes}
                onChange={(e) => setNewRoom({ ...newRoom, notes: e.target.value })}
                className={`${inputCls} md:col-span-2`}
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Zoom Room</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
