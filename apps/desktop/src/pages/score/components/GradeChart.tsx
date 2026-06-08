import ReactECharts from 'echarts-for-react';
import type { GradeStats } from '../../stores/types';

interface GradeChartProps {
  currentStats: GradeStats;
  previousStats: GradeStats | null;
}

export function GradeChart({ currentStats, previousStats }: GradeChartProps) {
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['本次', '上次'] },
    xAxis: {
      type: 'category',
      data: ['A等', 'B等', 'C等', 'D等'],
    },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: [
      {
        name: '本次',
        type: 'bar',
        data: [
          currentStats.aRate.toFixed(1),
          currentStats.bRate.toFixed(1),
          currentStats.cRate.toFixed(1),
          currentStats.dRate.toFixed(1),
        ],
      },
      {
        name: '上次',
        type: 'bar',
        data: previousStats
          ? [
              previousStats.aRate.toFixed(1),
              previousStats.bRate.toFixed(1),
              previousStats.cRate.toFixed(1),
              previousStats.dRate.toFixed(1),
            ]
          : [0, 0, 0, 0],
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 300 }} />;
}
