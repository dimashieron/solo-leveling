import React, { useState, useRef } from 'react';
import { ArrowLeft, Save, Globe, Moon, Droplets, Target, Bell, Download, Upload, Trash2, AlertTriangle, Camera, User } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { HunterProfile, GoalType } from '../types';
import { ImageCropperModal } from '../components/ImageCropperModal';

interface SettingsPageProps {
  profile: HunterProfile;
  onSaveProfile: (updatedProfile: HunterProfile) => void;
  onExportData: () => void;
  onImportData: (jsonString: string) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  profile,
  onSaveProfile,
  onExportData,
  onImportData,
  onResetProgress,
  onBack,
}) => {
  const { t, locale, setLocale } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState<string>(profile.name);
  const [avatar, setAvatar] = useState<string>(profile.avatar || 'default');
  const [sleepTargetTime, setSleepTargetTime] = useState<string>(profile.sleepTargetTime || '21:00');
  const [waterTargetMl, setWaterTargetMl] = useState<number>(profile.waterTargetMl || 2000);
  const [goal, setGoal] = useState<GoalType>(profile.goal || 'muscle_gain');
  const [notifications, setNotifications] = useState<boolean>(profile.notificationsEnabled ?? true);
  const [bodyWeight, setBodyWeight] = useState<number>(profile.bodyWeight || 70);
  const [height, setHeight] = useState<number>(profile.height || 175);

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [croppingImageSrc, setCroppingImageSrc] = useState<string | null>(null);

  const isCustomImage = avatar && (avatar.startsWith('data:image') || avatar.startsWith('http'));

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCroppingImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    setAvatar(croppedDataUrl);
    setCroppingImageSrc(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: HunterProfile = {
      ...profile,
      name,
      avatar,
      sleepTargetTime,
      waterTargetMl,
      goal,
      notificationsEnabled: notifications,
      bodyWeight,
      height,
      language: locale,
    };
    onSaveProfile(updated);
    onBack();
  };

  const handleLanguageChange = (lang: 'id' | 'en') => {
    setLocale(lang);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          onImportData(content);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6 pb-24 pt-2 px-4 max-w-md mx-auto text-slate-100">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('cancel')}</span>
        </button>

        <h2 className="text-sm font-black tracking-wider uppercase text-purple-200">
          {t('settings_title')}
        </h2>

        <div className="w-16" />
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Photo Upload Section */}
        <div className="space-y-2 p-4 rounded-xl bg-slate-950 border border-purple-500/30 text-center">
          <label className="text-xs font-bold text-slate-300 block">{t('avatar_select')}</label>

          <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
            <div className="relative w-18 h-18 rounded-full bg-slate-900 border-2 border-purple-400 overflow-hidden flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              {isCustomImage ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-9 h-9 text-purple-300" />
              )}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_0_10px_rgba(168,85,247,0.4)]"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{t('upload_from_gallery')}</span>
            </button>

            {isCustomImage && (
              <button
                type="button"
                onClick={() => setAvatar('default')}
                className="py-1.5 px-2.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 text-xs font-bold hover:bg-slate-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Hunter Name */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-300">{t('hunter_name')}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
            required
          />
        </div>

        {/* Language Selector */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('language_select')}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleLanguageChange('id')}
              className={`py-2 px-3 rounded text-xs font-bold transition-all ${
                locale === 'id'
                  ? 'bg-purple-600 text-white border border-purple-400'
                  : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`py-2 px-3 rounded text-xs font-bold transition-all ${
                locale === 'en'
                  ? 'bg-purple-600 text-white border border-purple-400'
                  : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Sleep Target Time */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('sleep_target_time')}</span>
          </label>
          <input
            type="time"
            value={sleepTargetTime}
            onChange={(e) => setSleepTargetTime(e.target.value)}
            className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
          />
        </div>

        {/* Water Target */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('water_target_ml')}</span>
          </label>
          <input
            type="number"
            step="100"
            value={waterTargetMl}
            onChange={(e) => setWaterTargetMl(parseInt(e.target.value, 10) || 2000)}
            className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
          />
        </div>

        {/* Body Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">{t('body_weight')} (kg)</label>
            <input
              type="number"
              value={bodyWeight}
              onChange={(e) => setBodyWeight(parseFloat(e.target.value) || 70)}
              className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">{t('height')} (cm)</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(parseFloat(e.target.value) || 175)}
              className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
            />
          </div>
        </div>

        {/* Goal */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-purple-400" />
            <span>{t('primary_goal')}</span>
          </label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value as GoalType)}
            className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
          >
            <option value="fat_loss">{t('goal_fat_loss')}</option>
            <option value="muscle_gain">{t('goal_muscle_gain')}</option>
            <option value="healthy_lifestyle">{t('goal_healthy_lifestyle')}</option>
            <option value="discipline">{t('goal_discipline')}</option>
          </select>
        </div>

        {/* Notifications Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold text-slate-300">{t('notifications')}</span>
          </div>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
            className="w-4 h-4 accent-purple-600"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(147,51,234,0.4)] transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{t('save_settings')}</span>
        </button>
      </form>

      {/* Export & Import Data Section */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        <h3 className="text-xs font-black tracking-wider uppercase text-purple-300">
          {t('data_management')}
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportData}
            className="py-2.5 px-3 rounded bg-slate-900 border border-purple-500/30 hover:border-purple-500 text-xs font-bold text-purple-200 flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>{t('export_data')}</span>
          </button>

          <label className="py-2.5 px-3 rounded bg-slate-900 border border-purple-500/30 hover:border-purple-500 text-xs font-bold text-purple-200 flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{t('import_data')}</span>
            <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* Danger Zone: Reset Progress */}
      <div className="pt-4 border-t border-red-950 space-y-3">
        <button
          type="button"
          onClick={() => setIsResetConfirmOpen(true)}
          className="w-full py-2.5 rounded bg-red-950/60 hover:bg-red-900 border border-red-600/50 text-xs font-bold text-red-300 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t('reset_progress')}</span>
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-xl system-danger-window p-5 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto animate-bounce" />
            <h3 className="text-base font-black text-red-400">{t('reset_confirm_title')}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{t('reset_confirm_desc')}</p>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="py-2.5 rounded bg-slate-800 text-slate-200 text-xs font-bold"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsResetConfirmOpen(false);
                  onResetProgress();
                }}
                className="py-2.5 rounded bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
              >
                {t('confirm_reset')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Photo Cropper Modal */}
      <ImageCropperModal
        imageSrc={croppingImageSrc}
        onClose={() => setCroppingImageSrc(null)}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
};
