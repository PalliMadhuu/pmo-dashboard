import { useEffect, useRef } from 'react';

interface ResourcesByClientChartProps {
  data: {
    client: string;
    billable: number;
    nonBillable: number;
  }[];
}

export function ResourcesByClientChart({ data }: ResourcesByClientChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 40, right: 40, bottom: 60, left: 120 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(...data.map(d => d.billable + d.nonBillable));
    const barHeight = chartHeight / data.length;

    for (let i = 0; i <= 6; i++) {
      const x = padding.left + (chartWidth * i) / 6;
      ctx.strokeStyle = '#2a3342';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      const value = Math.round((maxValue * i) / 6);
      ctx.fillText(value.toString(), x, padding.top + chartHeight + 20);
    }

    data.forEach((item, index) => {
      const y = padding.top + index * barHeight + barHeight * 0.15;
      const barActualHeight = barHeight * 0.7;

      const nonBillableWidth = (item.nonBillable / maxValue) * chartWidth;
      const billableWidth = (item.billable / maxValue) * chartWidth;

      ctx.fillStyle = '#1e40af';
      ctx.fillRect(padding.left, y, nonBillableWidth, barActualHeight);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      if (item.nonBillable > 0) {
        ctx.fillText(item.nonBillable.toString(), padding.left + nonBillableWidth / 2, y + barActualHeight / 2 + 4);
      }

      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(padding.left + nonBillableWidth, y, billableWidth, barActualHeight);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      if (item.billable > 0) {
        ctx.fillText(
          item.billable.toString(),
          padding.left + nonBillableWidth + billableWidth / 2,
          y + barActualHeight / 2 + 4
        );
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(item.client, padding.left - 10, y + barActualHeight / 2 + 4);
    });

    const legendY = 20;
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Count of Onboarded & Reserves by Client', padding.left, legendY + 2);

    const legendItems = [
      { label: 'Reserves', color: '#1e40af' },
      { label: 'Onboarded', color: '#3b82f6' },
    ];

    let currentX = padding.left + 140;
    legendItems.forEach((item) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(currentX, legendY - 8, 12, 12);

      ctx.fillStyle = '#ffffff';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, currentX + 18, legendY + 2);

      currentX += ctx.measureText(item.label).width + 35;
    });

  }, [data]);

  return (
    <div className="rounded-lg p-6" style={{ backgroundColor: '#1a1f2e' }}>
      <h3 className="text-lg font-semibold text-white mb-4">
        Count of Onboarded & Reserves by Client
      </h3>
      <div style={{ height: '400px' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
