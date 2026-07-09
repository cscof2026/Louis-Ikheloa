import React from 'react';

export const getLevelBadge = (level: string) => {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    'undergraduate-ft': { label: 'UG Full-Time', bg: 'bg-blue-100', text: 'text-blue-700' },
    'undergraduate-pt': { label: 'UG Part-Time', bg: 'bg-indigo-100', text: 'text-indigo-700' },
    'postgraduate':     { label: 'Postgraduate', bg: 'bg-teal-100',  text: 'text-teal-700'  },
    'masters':          { label: "Master's",     bg: 'bg-purple-100', text: 'text-purple-700' },
    'phd':              { label: 'PhD',           bg: 'bg-amber-100', text: 'text-amber-700' },
    'other':            { label: 'Other',         bg: 'bg-orange-100', text: 'text-orange-700' },
  };
  const entry = map[level] ?? { label: level, bg: 'bg-gray-100', text: 'text-gray-600' };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${entry.bg} ${entry.text}`}>
      {entry.label}
    </span>
  );
};
