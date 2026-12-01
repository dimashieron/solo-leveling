import React from 'react';
import { HunterStats } from '../types';

interface RadarChartProps {
  stats: HunterStats;
}

export const RadarChart: React.FC<RadarChartProps> = ({ stats }) => {
  const size = 220;
  const center = size / 2;
  const radius = 75;

  const axes = [
    { key: 'str', label: 'STR', value: stats.str },
    { key: 'agi', label: 'AGI', value: stats.agi },
    { key: 'vit', label: 'VIT', value: stats.vit },
    { key: 'int', label: 'INT', value: stats.int },
    { key: 'disc', label: 'DISC', value: stats.disc },
  ];

  const maxVal = Math.max(...axes.map((a) => a.value), 30);

  // Calculate coordinates for 5 axes (pentagon)
  const getCoordinates = (index: number, val: number) => {
    const angle = (Math.PI * 2 / 5) * index - Math.PI / 2;
    const r = (val / maxVal) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Concentric pentagon rings (levels 20%, 40%, 60%, 80%, 100%)
  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  const polygonPoints = axes
    .map((axis, i) => {
      const { x, y } = getCoordinates(i, axis.value);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.15" />
          </radialGradient>
          <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background Grid Rings */}
        {rings.map((ringFactor, rIndex) => {
          const ringPoints = axes
            .map((_, i) => {
              const { x, y } = getCoordinates(i, maxVal * ringFactor);
              return `${x},${y}`;
            })
            .join(' ');

          return (
            <polygon
              key={rIndex}
              points={ringPoints}
              fill="none"
              stroke="#2E1065"
              strokeWidth="1"
              strokeDasharray={rIndex === 4 ? 'none' : '2,2'}
            />
          );
        })}

        {/* Axis Lines */}
        {axes.map((_, i) => {
          const { x, y } = getCoordinates(i, maxVal);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#4C1D95"
              strokeWidth="1"
            />
          );
        })}

        {/* Stat Fill Area */}
        <polygon
          points={polygonPoints}
          fill="url(#radarFill)"
          stroke="#C084FC"
          strokeWidth="2"
          filter="url(#radarGlow)"
        />

        {/* Stat Value Vertices */}
        {axes.map((axis, i) => {
          const { x, y } = getCoordinates(i, axis.value);
          return <circle key={i} cx={x} cy={y} r="3" fill="#E9D5FF" stroke="#7C3AED" strokeWidth="1.5" />;
        })}

        {/* Labels */}
        {axes.map((axis, i) => {
          const { x, y } = getCoordinates(i, maxVal * 1.22);
          return (
            <text
              key={i}
              x={x}
              y={y + 4}
              textAnchor="middle"
              className="fill-purple-300 font-extrabold text-[11px] tracking-wider"
            >
              {axis.label} ({axis.value})
            </text>
          );
        })}
      </svg>
    </div>
  );
};
