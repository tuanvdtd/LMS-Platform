'use client';

import { useState } from 'react';
import { Lock, User } from 'lucide-react';
import { SecuritySettings } from '@/components/security/security-settings';
import { ProfileTab } from './profile-tab';

const TABS = [
  { id: 'profile', label: 'Hồ sơ', icon: User },
  { id: 'security', label: 'Bảo mật', icon: Lock },
];

// initialTab lấy từ ?tab= (liên kết Google/GitHub xong quay về đúng tab Bảo mật). Đổi tab ghi lại vào URL để tải lại trang không mất chỗ.
export function SettingsView({ initialTab }: { initialTab?: string }) {
  const [tab, setTabState] = useState(TABS.some((t) => t.id === initialTab) ? initialTab! : 'profile');
  const setTab = (id: string) => {
    setTabState(id);
    window.history.replaceState(null, '', `?tab=${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold mb-6" style={{ color: 'var(--foreground)' }}>Cài đặt</h1>

      <div role="tablist" aria-label="Mục cài đặt" className="flex gap-1 mb-8 border-b" style={{ borderColor: 'var(--border)' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors"
            style={{
              borderColor: tab === id ? 'var(--primary)' : 'transparent',
              color: tab === id ? 'var(--primary)' : 'var(--muted-foreground)',
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && <ProfileTab />}
      {tab === 'security' && <SecuritySettings />}
    </div>
  );
}
