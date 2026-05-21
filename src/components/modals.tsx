'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Archive, Trash2, Search, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Badge,
  Avatar,
  Input,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandDialog,
} from '@/components/ui'
import { cn } from '@/lib/utils'

// Helper to format dates
const formatDate = (isoString: string): string => {
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return isoString // Return original if invalid
  }
}

// Helper to format numbers
const formatNumber = (num: number | undefined): string => {
  if (typeof num === 'number') {
    return num.toLocaleString()
  }
  return ''
}

interface EntityDetailModalProps {
  item: Record<string, unknown> | null
  open: boolean
  onClose: () => void
  title: string
}

export function EntityDetailModal({ item, open, onClose, title }: EntityDetailModalProps) {
  if (!item) return null

  const renderValue = (key: string, value: unknown) => {
    if (typeof value === 'string' && (key.toLowerCase().includes('date') || key.toLowerCase().includes('at'))) {
      return formatDate(value)
    }
    if (typeof value === 'number') {
      return formatNumber(value)
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No'
    }
    if (Array.isArray(value)) {
      return value.join(', ')
    }
    return String(value)
  }

  const statusValue = item.status as string | undefined
  let statusVariant: 'default' | 'success' | 'warning' | 'error' | 'info' = 'default'
  if (statusValue) {
    if (['active', 'on_track', 'completed', 'published', 'enrolled', 'generated'].includes(statusValue.toLowerCase())) {
      statusVariant = 'success'
    } else if (['at_risk', 'paused', 'upcoming', 'processing'].includes(statusValue.toLowerCase())) {
      statusVariant = 'warning'
    } else if (['archived', 'dropped', 'refunded', 'ignored', 'failed'].includes(statusValue.toLowerCase())) {
      statusVariant = 'error'
    } else if (['draft', 'pending review'].includes(statusValue.toLowerCase())) {
      statusVariant = 'info'
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="max-w-xl">
        <ModalHeader title={title}>
          {statusValue && (
            <Badge variant={statusVariant} className="ml-2 capitalize">
              {statusValue.replace(/_/g, ' ')}
            </Badge>
          )}
        </ModalHeader>
        <ModalBody className="grid grid-cols-2 gap-4 text-sm text-zinc-600">
          {Object.entries(item)
            .filter(([key]) => key !== 'id' && key !== '__typename') // Filter out internal keys
            .map(([key, value]) => (
              <div key={key} className="flex flex-col">
                <span className="font-medium text-zinc-400 capitalize">
                  {key
                    .replace(/([A-Z])/g, ' $1')
                    .replace(/^./, (str) => str.toUpperCase())
                    .replace(/id$/i, 'ID')
                    .replace(/url$/i, 'URL')
                    .trim()}
                </span>
                <span className="text-zinc-800 break-words">{renderValue(key, value)}</span>
              </div>
            ))}
        </ModalBody>
        <ModalFooter className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="ghost"
            className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
            onClick={() => {
              console.log('Approve action for:', item.id)
              onClose()
            }}
          >
            <Check className="mr-1 h-4 w-4" /> Approve
          </Button>
          <Button
            variant="ghost"
            className="text-zinc-600 hover:bg-zinc-100 hover:text-zinc-700"
            onClick={() => {
              console.log('Archive action for:', item.id)
              onClose()
            }}
          >
            <Archive className="mr-1 h-4 w-4" /> Archive
          </Button>
          <Button
            variant="ghost"
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => {
              console.log('Delete action for:', item.id)
              onClose()
            }}
          >
            <Trash2 className="mr-1 h-4 w-4" /> Delete
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  title: string
  message: string
  onConfirm: () => void
  confirmLabel?: string
  variant?: 'danger' | 'info'
}

export function ConfirmModal({
  open,
  onClose,
  title,
  message,
  onConfirm,
  confirmLabel = 'Confirm',
  variant = 'info',
}: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent className="max-w-sm">
        <ModalHeader title={title} />
        <ModalBody className="text-zinc-600">{message}</ModalBody>
        <ModalFooter className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className={cn(
              variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
              variant === 'info' && 'bg-zinc-900 text-white hover:bg-zinc-700'
            )}
          >
            {confirmLabel}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

interface CommandPaletteItem {
  label: string
  href: string
  icon?: React.ReactNode
  description?: string
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  items: CommandPaletteItem[]
}

export function CommandPalette({ open, onClose, items }: CommandPaletteProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const filteredItems = useMemo(() => {
    if (!searchTerm) {
      return items
    }
    const lowercasedSearchTerm = searchTerm.toLowerCase()
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(lowercasedSearchTerm) ||
        item.description?.toLowerCase().includes(lowercasedSearchTerm)
    )
  }, [items, searchTerm])

  useEffect(() => {
    if (open) {
      setSearchTerm('')
      setSelectedIndex(0)
    }
  }, [open])

  useEffect(() => {
    // Keep selectedIndex within bounds when filteredItems change
    if (selectedIndex >= filteredItems.length) {
      setSelectedIndex(Math.max(0, filteredItems.length - 1))
    }
  }, [filteredItems, selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.min(filteredItems.length - 1, prev + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.max(0, prev - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredItems[selectedIndex]) {
        router.push(filteredItems[selectedIndex].href)
        onClose()
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <CommandDialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <CommandInput
        placeholder="Type a command or search..."
        value={searchTerm}
        onValueChange={setSearchTerm}
        autoFocus
      />
      <CommandList onKeyDown={handleKeyDown}>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          {filteredItems.map((item, index) => (
            <CommandItem
              key={item.href}
              value={item.label}
              onSelect={() => {
                router.push(item.href)
                onClose()
              }}
              className={cn(
                'flex items-center gap-2 cursor-pointer',
                selectedIndex === index && 'bg-zinc-100 dark:bg-zinc-800'
              )}
            >
              {item.icon}
              <div className="flex flex-col">
                <span>{item.label}</span>
                {item.description && <span className="text-sm text-zinc-400">{item.description}</span>}
              </div>
              {selectedIndex === index && (
                <ExternalLink className="ml-auto h-4 w-4 text-zinc-500 transition-opacity opacity-100" />
              )}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}