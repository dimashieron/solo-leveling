import React from 'react';
import { Home, Swords, BarChart3, User } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export type TabType = 'home' | 'quest' | 'stats' | 'profile';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  uncompletedQuestCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  uncompletedQuestCount = 0,
}) => {
  const { t } = useI18n();

  const navItems = [
    { id: 'home' as TabType, label: t('nav_home'), icon: Home },
    { id: 'quest' as TabType, label: t('nav_quest'), icon: Swords, badge: uncompletedQuestCount },
    { id: 'stats' as TabType, label: t('nav_stats'), icon: BarChart3 },
    { id: 'profile' as TabType, label: t('nav_profile'), icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0F]/95 backdrop-blur-lg border-t border-purple-500/20 max-w-md mx-auto px-4 py-2">
      <div className="grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`relative py-2 flex flex-col items-center justify-center rounded-lg transition-all duration-200 ${
                isActive
                  ? 'text-purple-300 font-bold bg-purple-950/40 border border-purple-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400 system-glow-text' : ''}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-purple-600 text-white font-extrabold text-[9px] flex items-center justify-center border border-slate-950 shadow-[0_0_8px_rgba(168,85,247,0.8)]">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] tracking-wider uppercase mt-1">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-3 h-0.5 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
