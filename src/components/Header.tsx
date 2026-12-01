import React from 'react';
import { Settings, Activity, User } from 'lucide-react';
import { RankType } from '../types';
import { getRankBadgeBg } from '../lib/progression';

interface HeaderProps {
  hunterName: string;
  rank: RankType;
  level: number;
  avatar?: string;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ hunterName, rank, level, onOpenSettings }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0F]/90 backdrop-blur-md border-b border-purple-500/20 px-4 py-3 flex items-center justify-between max-w-md mx-auto w-full">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-lg bg-purple-950/80 border border-purple-500/50 flex items-center justify-center overflow-hidden shadow-[0_0_10px_rgba(168,85,247,0.4)] shrink-0 p-1">
          <img 
            src="/solo-leveling-logo.png" 
            alt="Solo Leveling System" 
            className="w-full h-full object-contain"
            onError={(e) => {
              // Fallback if logo image missing
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-sm tracking-wider uppercase text-purple-200">SYSTEM</h1>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            Hunter: <span className="text-slate-200 font-bold">{hunterName}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className={`px-2 py-0.5 rounded border text-[11px] font-black uppercase ${getRankBadgeBg(rank)}`}>
          {rank}-Rank (Lv.{level})
        </div>
        <button
          onClick={onOpenSettings}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-purple-500/50 transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
