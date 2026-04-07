import { useEffect, useRef } from 'react';

interface ResourcesByDesignationChartProps {
  data: {
    designation: string;
    billable: number;
    nonBillable: number;
  }[];
}

export function ResourcesByDesignationChart({ data }: ResourcesByDesignationChartProps) {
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
    const padding = { top: 40, right: 40, bottom: 80, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(...data.map(d => d.billable + d.nonBillable));
    const gridLines = 4;
    const barWidth = chartWidth / data.length;

    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartHeight * i) / gridLines;
      ctx.strokeStyle = '#2a3342';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      const value = Math.round(maxValue - (maxValue * i) / gridLines);
      ctx.fillText(value.toString(), padding.left - 10, y + 4);
    }

    data.forEach((item, index) => {
      const x = padding.left + index * barWidth + barWidth * 0.15;
      const barActualWidth = barWidth * 0.7;

      const nonBillableHeight = (item.nonBillable / maxValue) * chartHeight;
      const billableHeight = (item.billable / maxValue) * chartHeight;

      const nonBillableY = padding.top + chartHeight - nonBillableHeight;
      ctx.fillStyle = '#1e40af';
      ctx.fillRect(x, nonBillableY, barActualWidth, nonBillableHeight);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      if (item.nonBillable > 0) {
        ctx.fillText(item.nonBillable.toString(), x + barActualWidth / 2, nonBillableY + nonBillableHeight / 2 + 4);
      }

      const billableY = nonBillableY - billableHeight;
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(x, billableY, barActualWidth, billableHeight);

      if (item.billable > 0) {
        ctx.fillText(item.billable.toString(), x + barActualWidth / 2, billableY + billableHeight / 2 + 4);
      }

      ctx.save();
      ctx.translate(x + barActualWidth / 2, padding.top + chartHeight + 15);
      ctx.rotate(-Math.PI / 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(item.designation, 0, 0);
      ctx.restore();
    });

    const legendY = 20;
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Onboarded & Reserves', padding.left, legendY + 2);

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
      <h3 className="text-lg font-semibold text-white mb-4">By Designation</h3>
      <div style={{ height: '400px' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
