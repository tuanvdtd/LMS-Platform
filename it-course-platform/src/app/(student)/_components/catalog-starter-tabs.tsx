'use client';

import { ROW_COURSE, ScrollRow } from '@/components/shared/scroll-row';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Tab "Phổ biến nhất / Mới nhất" + hàng card cuộn ngang (scroll-snap). Card render ở server, truyền vào qua `items`.
export function CatalogStarterTabs({ tabs }: { tabs: { value: string; label: string; items: React.ReactNode[] }[] }) {
  return (
    <Tabs defaultValue={tabs[0]?.value}>
      {/* h-auto! thắng h-8 mặc định của TabsList (trigger cao 44px tràn ra ngoài list); gạch chân -4px để nằm đè lên border-b */}
      <TabsList variant="line" className="h-auto! w-full justify-start gap-4 border-b">
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value} className="min-h-11 flex-none px-1 text-base after:bottom-[-4px]!">
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="pt-4">
          <ScrollRow label={`Khoá học ${t.label.toLowerCase()}`} item={ROW_COURSE}>{t.items}</ScrollRow>
        </TabsContent>
      ))}
    </Tabs>
  );
}
