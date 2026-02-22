'use client';

import Link from 'next/link';
import { Plus, Play, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const actions = [
  {
    label: 'Create New',
    description: 'Upload an image and generate motion prompts',
    href: '/create',
    icon: Plus,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    label: 'Generate Video',
    description: 'Run a video generation from an existing prompt',
    href: '/generate',
    icon: Play,
    color: 'text-green-500',
    bg: 'bg-green-500/10',
  },
  {
    label: 'View History',
    description: 'Browse all your past projects and generations',
    href: '/history',
    icon: Clock,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
];

export function QuickActions() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Quick Actions</h2>
      {actions.map((action) => (
        <Link key={action.href} href={action.href}>
          <Card className="hover:bg-accent/50 cursor-pointer py-4 transition-colors">
            <CardContent className="flex items-center gap-4">
              <div className={`rounded-lg p-3 ${action.bg}`}>
                <action.icon className={`size-5 ${action.color}`} />
              </div>
              <div>
                <p className="font-medium">{action.label}</p>
                <p className="text-muted-foreground text-sm">
                  {action.description}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
