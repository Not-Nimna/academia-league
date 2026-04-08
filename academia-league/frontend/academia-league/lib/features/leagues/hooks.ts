'use client'

import {
  createElement,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { mockActivityLog, mockLeagues, mockParticipants } from './data/mock'
import {
  getDemoLeagueUser,
  persistLeaguesSession,
  readLeaguesSession,
} from './api'
import type { User } from './types'

interface LeaguesSessionContextValue {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  isLoading: boolean
  loginAsDemo: (mode?: 'participant' | 'admin') => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

const LeaguesSessionContext = createContext<LeaguesSessionContextValue | undefined>(undefined)

interface LeaguesSessionProviderProps {
  children: ReactNode
  initialUser?: User | null
}

export function LeaguesSessionProvider({
  children,
  initialUser = null,
}: LeaguesSessionProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const saved = readLeaguesSession()
      if (saved) {
        setUser(saved)
      } else if (initialUser) {
        persistLeaguesSession(initialUser)
      }
    } catch {
      persistLeaguesSession(null)
      setUser(initialUser)
    } finally {
      setIsLoading(false)
    }
  }, [initialUser])

  const persist = (nextUser: User | null) => {
    setUser(nextUser)
    persistLeaguesSession(nextUser)
  }

  const value = useMemo<LeaguesSessionContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin' || user?.role === 'moderator',
      isLoading,
      loginAsDemo: (mode = 'participant') => {
        persist(getDemoLeagueUser(mode))
      },
      logout: () => persist(null),
      updateUser: (updates) => {
        if (!user) {
          return
        }

        persist({ ...user, ...updates })
      },
    }),
    [isLoading, user],
  )

  return createElement(LeaguesSessionContext.Provider, { value }, children)
}

export function useLeaguesSession() {
  const context = useContext(LeaguesSessionContext)

  if (!context) {
    throw new Error('useLeaguesSession must be used within a LeaguesSessionProvider')
  }

  return context
}

export function useLeagueById(leagueId: string) {
  return useMemo(
    () => mockLeagues.find((league) => league.id === leagueId) ?? null,
    [leagueId],
  )
}

export function useLeagueParticipants(leagueId: string) {
  return useMemo(
    () => mockParticipants.filter((participant) => participant.leagueId === leagueId),
    [leagueId],
  )
}

export function useLeagueActivity(leagueId: string) {
  return useMemo(
    () => mockActivityLog.filter((entry) => entry.leagueId === leagueId),
    [leagueId],
  )
}
