'use client';

import { Bot, BrainCircuit, Mic, Slash, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AIStatus } from './omniscient-ai-container';

type StatusIndicatorProps = {
  status: AIStatus;
};

const statusConfig = {
  idle: { Icon: Bot, label: 'Idle', color: 'text-primary' },
  listening: { Icon: Mic, label: 'Listening...', color: 'text-accent animate-pulse' },
  thinking: { Icon: BrainCircuit, label: 'Thinking...', color: 'text-yellow-500 animate-spin' },
  speaking: { Icon: Volume2, label: 'Speaking...', color: 'text-green-500' },
  interrupted: { Icon: Slash, label: 'Interrupted', color: 'text-orange-500' },
};

export const StatusIndicator = ({ status }: StatusIndicatorProps) => {
  const { Icon, label, color } = statusConfig[status] || statusConfig.idle;

  return (
    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground transition-all">
      <Icon className={cn('h-5 w-5', color)} />
      <span className="w-24 text-left">{label}</span>
    </div>
  );
};
