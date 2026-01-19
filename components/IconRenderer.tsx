
import React from 'react';
import * as Icons from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
  size?: number;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = "text-red-500", size = 24 }) => {
  // Map our template strings to actual Lucide component names
  const iconMap: Record<string, keyof typeof Icons> = {
    'gym': 'Dumbbell',
    'focus': 'Briefcase',
    'calories': 'Flame',
    'steps': 'Activity',
    'sleep': 'Moon',
    'check': 'CheckCircle2',
    'heart': 'Heart',
    'coffee': 'Coffee',
    'trophy': 'Trophy',
    'target': 'Target',
    'book': 'BookOpen',
    'sun': 'Sun'
  };

  const lucideName = iconMap[name.toLowerCase()] || iconMap['target'];
  const LucideIcon = (Icons as any)[lucideName] as React.FC<any>;

  if (!LucideIcon) return null;

  return <LucideIcon className={className} size={size} strokeWidth={2.5} />;
};

export const AVAILABLE_ICONS = ['gym', 'focus', 'calories', 'steps', 'sleep', 'heart', 'coffee', 'trophy', 'target', 'book', 'sun'];
