'use client';

import { FolderOpen, Video, TrendingUp, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { HistoryEntry } from '@/types/history';

interface StatsOverviewProps {
  history: HistoryEntry[];
}

export function StatsOverview({ history }: StatsOverviewProps) {
  const totalProjects = history.length;

  const totalGenerations = history.reduce(
    (sum, entry) => sum + entry.generations.length,
    0
  );

  const completedGenerations = history.reduce(
    (sum, entry) =>
      sum + entry.generations.filter((g) => g.status === 'Completed').length,
    0
  );

  const successRate =
    totalGenerations > 0
      ? Math.round((completedGenerations / totalGenerations) * 100)
      : 0;

  const totalPrompts = history.reduce(
    (sum, entry) => sum + entry.prompts.length,
    0
  );

  const stats = [
    {
      label: 'Total Projects',
      value: totalProjects,
      icon: FolderOpen,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: 'Total Generations',
      value: totalGenerations,
      icon: Video,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
    {
      label: 'Success Rate',
      value: `${successRate}%`,
      icon: TrendingUp,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
    },
    {
      label: 'Prompts Generated',
      value: totalPrompts,
      icon: FileText,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="py-4">
          <CardContent className="flex items-center gap-4">
            <div className={`rounded-lg p-3 ${stat.bg}`}>
              <stat.icon className={`size-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
