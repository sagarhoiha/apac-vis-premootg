import React from 'react';
import { Mail, MapPin, Globe } from 'lucide-react';

export const ContactPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 bg-white text-neutral-900">
      <div className="border-b-2 border-neutral-900 pb-6 space-y-2">
        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
          Organising Committee &amp; Secretariat
        </p>
        <h1 className="text-3xl font-serif font-semibold text-neutral-900">
          Contact the Pre-Moot Registry
        </h1>
        <p className="text-sm text-neutral-600 max-w-2xl leading-relaxed">
          For inquiries regarding university registration, arbitrator participation, online hearing rooms, or Kuala Lumpur in-person elimination rounds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 bg-white border border-neutral-200 space-y-2">
          <Mail className="w-5 h-5 text-neutral-900" />
          <h3 className="font-serif font-semibold text-base text-neutral-900">
            Organising Committee
          </h3>
          <p className="text-xs font-mono text-neutral-800 break-all">
            secretariat@example.com
          </p>
          <span className="text-[11px] text-neutral-500 block pt-1">
            Official competition registry &amp; secretariat
          </span>
        </div>

        <div className="p-6 bg-white border border-neutral-200 space-y-2">
          <MapPin className="w-5 h-5 text-neutral-900" />
          <h3 className="font-serif font-semibold text-base text-neutral-900">
            Elimination Rounds Venue
          </h3>
          <p className="text-xs text-neutral-700 leading-relaxed">
            Asian International Arbitration Centre (AIAC), Bangunan Sulaiman, Jalan Sultan Hishamuddin, 50000 Kuala Lumpur, Malaysia
          </p>
          <span className="text-[11px] font-mono text-neutral-500 block pt-1">
            1–5 March 2027
          </span>
        </div>

        <div className="p-6 bg-white border border-neutral-200 space-y-2">
          <Globe className="w-5 h-5 text-neutral-900" />
          <h3 className="font-serif font-semibold text-base text-neutral-900">
            Official Website
          </h3>
          <p className="text-xs font-mono text-neutral-800">www.apacvispremoot.com</p>
          <span className="text-[11px] text-neutral-500 block pt-1">
            Online General Rounds &amp; In-Person Finals
          </span>
        </div>
      </div>
    </div>
  );
};
