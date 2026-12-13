import React, { useState } from 'react';
import { AnnouncementItem } from '../types';
import { Search, Pin, Calendar, User } from 'lucide-react';

interface AnnouncementsProps {
  announcements: AnnouncementItem[];
}

export const Announcements: React.FC<AnnouncementsProps> = ({ announcements }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Per Page 6 feedback: removed 'Procedural Order' and 'Scoring Update'
  const categories = ['All', 'Schedule & Rooms', 'Important Notice'];

  const filtered = announcements.filter((ann) => {
    if (selectedCategory !== 'All' && ann.category !== selectedCategory) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ann.title.toLowerCase().includes(q) ||
      ann.content.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 bg-white text-neutral-950">
      {/* Formal Monochrome Header */}
      <div className="border-b border-neutral-200 pb-6 space-y-1.5">
        <div className="text-xs font-mono uppercase tracking-wider text-neutral-500">
          Official Bulletin Board
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
          Notices &amp; Schedule Broadcasts
        </h1>
        <p className="text-sm text-neutral-600">
          Check regularly for messages from the Organising Committee.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
        <div className="flex items-center gap-1 p-1 rounded-md bg-neutral-100 border border-neutral-200 self-start">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                selectedCategory === c
                  ? 'bg-neutral-950 text-white font-semibold'
                  : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search bulletins..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-2 rounded-md text-xs bg-white border border-neutral-300 text-neutral-950 w-full sm:w-64 focus:outline-none focus:border-neutral-950"
          />
        </div>
      </div>

      {/* Bulletins List */}
      <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-lg bg-white">
        {filtered.map((ann) => (
          <article key={ann.id} className="p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <div className="flex items-center gap-2 font-mono">
                {ann.isPinned && (
                  <span className="inline-flex items-center gap-1 font-semibold text-neutral-950">
                    <Pin className="w-3 h-3" /> Pinned
                  </span>
                )}
                {ann.isPinned && <span aria-hidden="true">·</span>}
                <span>
                  {ann.category === 'Procedural Order' || ann.category === 'Scoring Update'
                    ? 'Important Notice'
                    : ann.category}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                <span>{ann.date}</span>
              </div>
            </div>

            <h2 className="text-lg font-bold font-serif text-neutral-950">
              {ann.title}
            </h2>

            <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
              {ann.content}
            </p>

            <div className="pt-2 flex items-center justify-between text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>
                  Issued by:{' '}
                  <strong className="text-neutral-800">
                    {ann.author.includes('Director Example One') || ann.author.includes('Director Example Two')
                      ? 'Organising Committee'
                      : ann.author}
                  </strong>
                </span>
              </span>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-neutral-500">
            No notices match your current filter.
          </div>
        )}
      </div>
    </div>
  );
};
