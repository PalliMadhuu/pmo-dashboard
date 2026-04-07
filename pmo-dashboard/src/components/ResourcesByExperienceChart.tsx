import { useEffect, useRef } from 'react';

interface ResourcesByExperienceChartProps {
  data: {
    range: string;
    increase: number;
    decrease: number;
    total: number;
  }[];
}

export function ResourcesByExperienceChart({ data }: ResourcesByExperienceChartProps) {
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
    const padding = { top: 40, right: 80, bottom: 80, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(...data.map(d => d.total));
    const gridLines = 5;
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
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      const value = Math.round(maxValue - (maxValue * i) / gridLines);
      ctx.fillText(value.toString(), padding.left - 10, y + 4);
    }

    let cumulativeValue = 0;
    data.forEach((item, index) => {
      const x = padding.left + index * barWidth + barWidth * 0.1;
      const barActualWidth = barWidth * 0.8;

      if (index < data.length - 1) {
        const increaseHeight = (item.increase / maxValue) * chartHeight;
        const decreaseHeight = (item.decrease / maxValue) * chartHeight;

        const increaseY = padding.top + chartHeight - (cumulativeValue / maxValue) * chartHeight - increaseHeight;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x, increaseY, barActualWidth, increaseHeight);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.increase.toString(), x + barActualWidth / 2, increaseY - 5);

        const decreaseY = increaseY - decreaseHeight;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x, decreaseY, barActualWidth, decreaseHeight);

        cumulativeValue += item.increase;
      } else {
        const totalHeight = (item.total / maxValue) * chartHeight;
        const totalY = padding.top + chartHeight - totalHeight;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(x, totalY, barActualWidth, totalHeight);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.total.toString(), x + barActualWidth / 2, totalY - 5);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      const label = item.range.split(' ');
      label.forEach((line, i) => {
        ctx.fillText(line, x + barActualWidth / 2, padding.top + chartHeight + 20 + i * 15);
      });
    });

    const legendY = 20;
    const legendItems = [
      { label: 'Increase', color: '#10b981' },
      { label: 'Decrease', color: '#ef4444' },
      { label: 'Total', color: '#3b82f6' },
    ];

    let legendX = padding.left;
    legendItems.forEach((item) => {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(legendX, legendY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, legendX + 10, legendY + 4);

      legendX += ctx.measureText(item.label).width + 40;
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Experience Range', padding.left + chartWidth / 2, height - 10);

    ctx.save();
    ctx.translate(15, padding.top + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Resources', 0, 0);
    ctx.restore();
  }, [data]);

  return (
    <div className="rounded-lg p-6" style={{ backgroundColor: '#1a1f2e' }}>
      <h3 className="text-lg font-semibold text-white mb-4">Resources by Experience Range</h3>
      <div style={{ height: '400px' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
