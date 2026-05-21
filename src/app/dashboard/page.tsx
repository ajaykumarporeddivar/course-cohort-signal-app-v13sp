'use client';

import React, { useState, useEffect } from 'react';
import {
  MOCK_LEARNERS,
  RECENT_ACTIVITY,
  DEMO_USER,
  CHART_DATA,
  SPARKLINE_DATA,
  MOCK_COHORTS,
  MOCK_SIGNALS,
  MOCK_LESSONS,
} from '@/lib/data';
import { formatDate, cn } from '@/lib/utils';
import { StatCard, Card, CardHeader, CardTitle, CardContent, Badge, Avatar, Table, Button } from '@/components/ui';
import { BarChart, Sparkline } from '@/components/charts';
import { AppHeader } from '@/components/layout';
import { Search, Download } from 'lucide-react';
import { ILearner, ICohort, ISignal } from '@/lib/types';

interface LearnerTableColumn {
  id: string;
  header: string;
  accessor: (learner: ILearner) => React.ReactNode;
  sortable?: boolean;
}

export default function DashboardPage() {
  const [selectedLearnerId, setSelectedLearnerId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Derive stats for KPI cards
  const totalLearnersAtRisk = MOCK_SIGNALS.filter(s => s.status === 'at_risk').length;
  const weakestLesson = MOCK_LESSONS.find(lesson => {
    const lessonSignals = MOCK_SIGNALS.filter(s => s.lessonId === lesson.id);
    return lessonSignals.some(s => s.type === 'completion_risk' && s.status === 'at_risk');
  }) || MOCK_LESSONS[0]; // Fallback to first lesson if no specific "weakest" found
  const averageEngagementScore = (MOCK_SIGNALS.reduce((sum, s) => sum + (s.score || 0), 0) / MOCK_SIGNALS.length).toFixed(1);
  const overallRefundRisk = MOCK_SIGNALS.filter(s => s.type === 'refund_risk' && s.status === 'at_risk').length;

  const kpiCards = [
    {
      title: 'Learners At Risk',
      value: totalLearnersAtRisk.toString(),
      changeType: 'negative' as const, // For styling
      changeValue: (totalLearnersAtRisk > 0 ? ((totalLearnersAtRisk / MOCK_LEARNERS.length) * 100).toFixed(1) : '0') + '%',
      sparklineData: SPARKLINE_DATA[0],
      subtitle: 'Based on active signals'
    },
    {
      title: 'Avg. Engagement Score',
      value: averageEngagementScore + '%',
      changeType: 'positive' as const,
      changeValue: '↑ 3.2%',
      sparklineData: SPARKLINE_DATA[1],
      subtitle: 'Across all cohorts'
    },
    {
      title: 'Weakest Lesson',
      value: weakestLesson.title,
      changeType: 'neutral' as const, // Or negative, depending on context
      changeValue: '62% completion', // Mock value
      sparklineData: SPARKLINE_DATA[2],
      subtitle: 'Needs review'
    },
    {
      title: 'Refund Risk Signals',
      value: overallRefundRisk.toString(),
      changeType: 'negative' as const,
      changeValue: '↑ 1.5%',
      sparklineData: SPARKLINE_DATA[3],
      subtitle: 'Proactive mitigation'
    },
  ];

  // Filtered learners for the table
  const filteredLearners = MOCK_LEARNERS.filter(learner =>
    learner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    learner.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const LEARNER_COLUMNS: LearnerTableColumn[] = [
    {
      id: 'name',
      header: 'Learner Name',
      accessor: (learner: ILearner) => learner.name,
      sortable: true,
    },
    {
      id: 'email',
      header: 'Email',
      accessor: (learner: ILearner) => learner.email,
      sortable: true,
    },
    {
      id: 'cohort',
      header: 'Cohort',
      accessor: (learner: ILearner) => {
        const cohort = MOCK_COHORTS.find((c: ICohort) => c.id === learner.cohortId);
        return cohort?.name || 'N/A';
      },
      sortable: true,
    },
    {
      id: 'enrollmentStatus',
      header: 'Status',
      accessor: (learner: ILearner) => {
        let variant: 'success' | 'warning' | 'error' | 'default' = 'default';
        if (learner.enrollmentStatus === 'enrolled') variant = 'success';
        if (learner.enrollmentStatus === 'paused') variant = 'warning';
        if (learner.enrollmentStatus === 'dropped' || learner.enrollmentStatus === 'refunded') variant = 'error';
        return <Badge variant={variant} className="capitalize">{learner.enrollmentStatus.replace('_', ' ')}</Badge>;
      },
      sortable: true,
    },
    {
      id: 'signals',
      header: 'Signals',
      accessor: (learner: ILearner) => {
        const signals = MOCK_SIGNALS.filter((s: ISignal) => s.learnerId === learner.id);
        const atRiskSignals = signals.filter(s => s.status === 'at_risk').length;
        if (atRiskSignals > 0) {
          return <Badge variant="error">{atRiskSignals} At Risk</Badge>;
        }
        return <span className="text-zinc-600">{signals.length} total</span>;
      },
    },
    {
      id: 'lastActivity',
      header: 'Last Activity',
      accessor: (learner: ILearner) => formatDate(learner.updatedAt),
      sortable: true,
    },
  ];

  const handleExportCSV = () => {
    const headers = LEARNER_COLUMNS.map(col => col.header).join(',');
    const rows = filteredLearners.map(learner =>
      LEARNER_COLUMNS.map(col => {
        const value = col.accessor(learner);
        // Handle React nodes for badge etc. by converting to string
        if (typeof value === 'object' && value !== null && 'props' in value && value.props.children) {
          return value.props.children.toString();
        }
        return value?.toString().replace(/,/g, '') || '';
      }).join(',')
    ).join('\n');

    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'learners_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Learners exported to CSV!');
  };

  const showToast = (message: string) => {
    setToastMsg(message);
  };

  useEffect(() => {
    if (toastMsg) {
      const timer = setTimeout(() => {
        setToastMsg(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [toastMsg]);

  return (
    <div className="space-y-6">
      <AppHeader
        title="Dashboard"
        subtitle={`Good morning, ${DEMO_USER.name}`}
        actions={
          <Button size="sm" onClick={() => showToast('New Learner workflow initiated!')}>
            + New Learner
          </Button>
        }
      />

      {/* Section 2: KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => (
          <StatCard
            key={index}
            title={kpi.title}
            value={kpi.value}
            changeType={kpi.changeType}
            changeValue={kpi.changeValue}
            sparkline={kpi.sparklineData}
            subtitle={kpi.subtitle}
          />
        ))}
      </div>

      {/* Section 3: Chart + Activity split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Learner Engagement Trend</CardTitle>
            <p className="text-zinc-600 text-sm">Last 12 weeks</p>
          </CardHeader>
          <CardContent>
            <BarChart data={CHART_DATA.weekly} labels={CHART_DATA.labels} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {RECENT_ACTIVITY.map(activity => (
              <div key={activity.id} className="flex items-center gap-3 py-2 border-b border-zinc-50 last:border-0">
                <Avatar src={activity.avatar} alt={activity.user} size="sm" />
                <div>
                  <p className="text-zinc-900 text-sm font-medium">{activity.user}</p>
                  <p className="text-zinc-600 text-sm">{activity.action}</p>
                </div>
                <p className="text-zinc-400 text-xs ml-auto">{formatDate(activity.time, { time: true })}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Section 4: Main data table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle>All Learners</CardTitle>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search learners..."
                className="pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-md focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table<ILearner>
            data={filteredLearners.slice(0, 10)} // Show 10 rows
            columns={LEARNER_COLUMNS}
            renderRow={(learner) => (
              <tr
                key={learner.id}
                className={cn(
                  "hover:bg-zinc-50 cursor-pointer",
                  selectedLearnerId === learner.id && "bg-zinc-100"
                )}
                onClick={() => setSelectedLearnerId(learner.id)}
              >
                {LEARNER_COLUMNS.map((col) => (
                  <td key={col.id} className="px-4 py-3 text-sm text-zinc-700">
                    {col.accessor(learner)}
                  </td>
                ))}
              </tr>
            )}
            emptyMessage="No learners found matching your criteria."
          />
          <div className="mt-4 text-sm text-zinc-600">
            Showing {Math.min(filteredLearners.length, 10)} of {filteredLearners.length} results
          </div>
        </CardContent>
      </Card>

      {/* Section 5: Quick Actions row */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Button onClick={() => showToast('New Learner added!')}>Add New Learner</Button>
          <Button variant="secondary" onClick={() => showToast('Reviewing signals for all cohorts...')}>Review Signals</Button>
          <Button variant="secondary" onClick={() => showToast('Generating Cohort Report...')}>Generate Report</Button>
          <Button variant="secondary" onClick={() => showToast('Navigating to Course Configuration...')}>Configure Course</Button>
        </CardContent>
      </Card>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm shadow-lg animate-fade-in-up">
          {toastMsg}
        </div>
      )}
    </div>
  );
}