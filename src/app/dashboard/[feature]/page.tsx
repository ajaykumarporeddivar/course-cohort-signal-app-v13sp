'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { AppHeader } from '@/components/layout'
import { formatDate, formatCurrency } from '@/lib/utils'
// ⚠ Import ONLY the MOCK arrays defined in your SPEC CONTRACT Entity Reference Table:
import { MOCK_LEARNERS, MOCK_SIGNALS, MOCK_COHORTS, MOCK_REPORTS, MOCK_COURSES } from '@/lib/data'
import { Search, Plus, Download, Eye, UploadCloud, LayoutDashboard, FileText } from 'lucide-react'
import { ILearner, ISignal, ICohort, IReport, ICourse } from '@/lib/types'

export default function FeaturePage() {
  const params = useParams()
  const slug = (params.feature as string) ?? ''
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  // ── Feature 1: Learner Signal Intake (/dashboard/learner-signals) ──────────────────────
  if (slug === 'learner-signals') {
    const signalsWithDetails = MOCK_SIGNALS.map(signal => {
      const learner = MOCK_LEARNERS.find(l => l.id === signal.learnerId)
      const cohort = MOCK_COHORTS.find(c => c.id === signal.cohortId)
      return {
        ...signal,
        learnerName: learner?.name || 'Unknown Learner',
        learnerEmail: learner?.email || 'N/A',
        cohortName: cohort?.name || 'N/A',
      }
    })

    const items = signalsWithDetails.filter(s =>
      (!search || s.learnerName.toLowerCase().includes(search.toLowerCase()) || s.message.toLowerCase().includes(search.toLowerCase()) || s.cohortName.toLowerCase().includes(search.toLowerCase())) &&
      (!statusFilter || s.status === statusFilter)
    )

    const getSignalBadgeVariant = (status: ISignal['status']) => {
      switch (status) {
        case 'at_risk': return 'error'
        case 'on_track': return 'success'
        case 'completed': return 'success'
        case 'ignored': return 'info'
        case 'resolved': return 'success'
        default: return 'info'
      }
    }

    return (
      <div className="space-y-6">
        <AppHeader
          title="Learner Signals"
          subtitle={`${items.length} signals total`}
          actions={<Button size="sm"><Plus size={14} className="mr-1" />New Learner Signal</Button>}
        />
        <Card>
          <CardHeader>
            <div className="flex gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search learners or signals..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white focus:outline-none"
              >
                <option value="">All statuses</option>
                <option value="at_risk">At Risk</option>
                <option value="on_track">On Track</option>
                <option value="completed">Completed</option>
                <option value="ignored">Ignored</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr className="text-left text-zinc-500 text-xs uppercase tracking-wide">
                  <th className="px-6 py-3">Learner Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Cohort</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Generated At</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {items.map(signal => (
                  <tr
                    key={signal.id}
                    onClick={() => setSelected(selected === signal.id ? null : signal.id)}
                    className={`hover:bg-zinc-50 cursor-pointer transition-colors ${selected === signal.id ? 'bg-indigo-50' : ''}`}
                  >
                    <td className="px-6 py-3 font-medium text-zinc-900">{signal.learnerName}</td>
                    <td className="px-6 py-3 text-zinc-500">{signal.learnerEmail}</td>
                    <td className="px-6 py-3 text-zinc-700">{signal.cohortName}</td>
                    <td className="px-6 py-3 text-zinc-700 capitalize">{signal.type.replace(/_/g, ' ')}</td>
                    <td className="px-6 py-3">
                      <Badge variant={getSignalBadgeVariant(signal.status)}>
                        {signal.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-zinc-400 text-xs">{formatDate(new Date(signal.generatedAt))}</td>
                    <td className="px-6 py-3">
                      <button className="text-zinc-400 hover:text-zinc-700 p-1"><Eye size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-6 py-3 border-t border-zinc-100 text-xs text-zinc-400">
              Showing {items.length} of {MOCK_SIGNALS.length} signals
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── Feature 2: Cohort Operating Dashboard (/dashboard/cohort-dashboard) ──────────────────────
  if (slug === 'cohort-dashboard') {
    const cohortsWithCourse = MOCK_COHORTS.map(cohort => {
      const