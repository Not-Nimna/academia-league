'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { currentUser } from '@/lib/features/leagues/data/mock'
import {
  getDemoLeagueUser,
  persistLeaguesSession,
  readLeaguesSession,
} from '@/lib/features/leagues/api'
import type { User } from '@/lib/features/leagues/types'

interface LeaguesSessionContextValue {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  isLoading: boolean
  loginAsDemo: (mode?: 'participant' | 'admin') => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

const LeaguesSessionContext = createContext<LeaguesSessionContextValue | undefined>(
  undefined,
)

interface LeaguesSessionProviderProps {
  children: ReactNode
  initialUser?: User | null
}

export function LeaguesSessionProvider({
  children,
  initialUser = currentUser,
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

  return (
    <LeaguesSessionContext.Provider value={value}>
      {children}
    </LeaguesSessionContext.Provider>
  )
}

export function useLeaguesSession() {
  const context = useContext(LeaguesSessionContext)

  if (!context) {
    throw new Error('useLeaguesSession must be used within LeaguesSessionProvider')
  }

  return context
}

