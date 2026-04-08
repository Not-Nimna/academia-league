'use client'

import type { ReactNode } from 'react'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/leagues/components/ui/tabs";

type TeamTabDefinition = {
  label: string
  value: string
  content: ReactNode
}

type TeamPageTabsProps = {
  activeTab: string
  onTabChange: (value: string) => void
  tabs: TeamTabDefinition[]
}

export function TeamPageTabs({
  activeTab,
  onTabChange,
  tabs,
}: TeamPageTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabsList className="mb-6 h-auto w-auto justify-start rounded-full border border-[#ddd5c6] bg-white/92 p-1 shadow-sm">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="rounded-full px-4 py-2 text-slate-600 data-[state=active]:bg-[#458bd1] data-[state=active]:text-white data-[state=active]:shadow-none"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-0">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
