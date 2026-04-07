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
      <TabsList className="mb-6 h-auto w-auto justify-start rounded-lg border border-border bg-card p-1">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="rounded-md px-4 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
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
