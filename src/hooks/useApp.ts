'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'

export function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(initial)
  const isMounted = useRef(false)

  // SSR-safe: Read from localStorage only after component mounts
  useEffect(() => {
    isMounted.current = true
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error)
    }
    return () => {
      isMounted.current = false
    }
  }, [key])

  // Write to localStorage when value changes
  const setValue = (value: T): void => {
    try {
      setStoredValue(value)
      if (isMounted.current) {
        window.localStorage.setItem(key, JSON.stringify(value))
      }
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue]
}

export function useFilter<T extends Record<string, unknown>>(
  items: T[],
  fields: (keyof T)[]
): {
  filtered: T[]
  search: string
  setSearch: (s: string) => void
  status: string
  setStatus: (s: string) => void
} {
  const [search, setSearch] = useState<string>('')
  const [status, setStatus] = useState<string>('')

  const filtered = useMemo<T[]>(() => {
    let filteredItems = items

    if (search) {
      const lowercasedSearch = search.toLowerCase()
      filteredItems = filteredItems.filter((item) =>
        fields.some((field) => {
          const value = item[field]
          return typeof value === 'string' && value.toLowerCase().includes(lowercasedSearch)
        })
      )
    }

    if (status) {
      filteredItems = filteredItems.filter((item) => item.status === status)
    }

    return filteredItems
  }, [items, search, status, fields])

  return { filtered, search, setSearch, status, setStatus }
}

export function useModal<T = unknown>(): {
  isOpen: boolean
  open: (item?: T) => void
  close: () => void
  activeItem: T | null
} {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [activeItem, setActiveItem] = useState<T | null>(null)

  const open = (item?: T): void => {
    setActiveItem(item ?? null)
    setIsOpen(true)
  }

  const close = (): void => {
    setIsOpen(false)
    setActiveItem(null)
  }

  return { isOpen, open, close, activeItem }
}

export function useDemoToast(): {
  message: string
  type: 'success' | 'error' | 'info'
  visible: boolean
  show: (msg: string, type?: 'success' | 'error' | 'info') => void
} {
  const [message, setMessage] = useState<string>('')
  const [type, setType] = useState<'success' | 'error' | 'info'>('info')
  const [visible, setVisible] = useState<boolean>(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const show = (msg: string, toastType: 'success' | 'error' | 'info' = 'info'): void => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    setMessage(msg)
    setType(toastType)
    setVisible(true)
    timerRef.current = setTimeout(() => {
      setVisible(false)
      timerRef.current = null
    }, 2500)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return { message, type, visible, show }
}