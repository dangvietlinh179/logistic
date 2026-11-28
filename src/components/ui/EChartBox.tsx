import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { useEffect, useRef } from 'react';

interface EChartBoxProps {
  option: EChartsOption;
  height?: number;
  className?: string;
  onChartClick?: (params: { name?: string; value?: unknown; dataIndex?: number }) => void;
}

export function EChartBox({ option, height = 280, className = '', onChartClick }: EChartBoxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chart = echarts.init(el);
    instanceRef.current = chart;

    const ro = new ResizeObserver(() => {
      chart.resize();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.dispose();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = instanceRef.current;
    if (!chart) return;
    chart.setOption(option, { notMerge: true });
  }, [option]);

  useEffect(() => {
    const chart = instanceRef.current;
    if (!chart || !onChartClick) return;
    const handler = (params: unknown) => {
      onChartClick(params as { name?: string; value?: unknown; dataIndex?: number });
    };
    chart.on('click', handler);
    return () => {
      chart.off('click', handler);
    };
  }, [onChartClick]);

  return <div ref={containerRef} style={{ height }} className={`w-full ${className}`} />;
}
