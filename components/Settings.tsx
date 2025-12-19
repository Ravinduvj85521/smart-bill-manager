
import React from 'react';
import { User, Bell, Globe, CreditCard, Database, RefreshCcw, Moon, Sun } from 'lucide-react';

interface SettingsProps {
  currency: string;
  setCurrency: (val: string) => void;
  remindersEnabled: boolean;
  setRemindersEnabled: (val: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  onSync: () => Promise<void>;
  isSyncing: boolean;
}

const Settings: React.FC<SettingsProps> = ({ 
  currency, 
  setCurrency, 
  remindersEnabled, 
  setRemindersEnabled,
  isDarkMode,
  setIsDarkMode,
  onSync,
  isSyncing
}) => {
  const settingsSections = [
    {
      title: 'Profile',
      icon: <User className="text-blue-600" />,
      content: (
        <div className="flex items-center gap-5 py-2">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-black text-2xl shadow-inner">
            U
          </div>
          <div>
            <h4 className="font-black text-gray-900 dark:text-white text-lg">Utility User</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">user@utilitywise.io</p>
            <button className="text-xs text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest mt-2 hover:underline">Edit Credentials</button>
          </div>
        </div>
      )
    },
    {
      title: 'Appearance',
      icon: isDarkMode ? <Moon className="text-indigo-600" /> : <Sun className="text-amber-500" />,
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Dark Mode</span>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`w-12 h-6 rounded-full transition-all relative p-1 ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-all transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider">
            Switch between light and dark themes for better eye comfort.
          </p>
        </div>
      )
    },
    {
      title: 'Preferences',
      icon: <Globe className="text-purple-600" />,
      content: (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-gray-400 dark:text-gray-500" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Push Notifications</span>
            </div>
            <button 
              onClick={() => setRemindersEnabled(!remindersEnabled)}
              className={`w-12 h-6 rounded-full transition-all relative p-1 ${remindersEnabled ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-all transform ${remindersEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard size={18} className="text-gray-400 dark:text-gray-500" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Regional Currency</span>
            </div>
            <select 
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="text-sm bg-transparent font-black text-blue-600 dark:text-blue-400 outline-none cursor-pointer"
            >
              <option value="LKR">LKR (Rs.)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>
      )
    },
    {
      title: 'Database Cloud',
      icon: <Database className="text-emerald-600" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
            Synchronize your local application state with Supabase to persist your records across all platforms.
          </p>
          <button 
            onClick={onSync}
            disabled={isSyncing}
            className={`w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all border ${
              isSyncing 
                ? 'bg-gray-50 dark:bg-gray-800 text-gray-400 border-gray-100 dark:border-gray-700 cursor-not-allowed' 
                : 'bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30 hover:bg-blue-50 dark:hover:bg-blue-900/20 active:scale-95'
            }`}
          >
            <RefreshCcw size={18} className={isSyncing ? "animate-spin" : ""} />
            {isSyncing ? 'Syncing...' : 'Sync Cloud'}
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 px-2 md:px-0">
      <div className="px-1">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 font-medium">Application preferences and security</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
        {settingsSections.map((section, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-900 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col group transition-all hover:shadow-md">
            <div className="p-5 border-b border-gray-50 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex items-center gap-3">
              <div className="p-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm">{section.icon}</div>
              <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-widest text-xs">{section.title}</h3>
            </div>
            <div className="p-8 flex-1">
              {section.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;
