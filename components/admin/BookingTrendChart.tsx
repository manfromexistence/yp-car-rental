'use client';

import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildAdminTimeSeries, type ChartTimeRange } from '@/lib/rental-logic';
import type { Booking } from '@/lib/types';

export function BookingTrendChart({
  bookings,
  height = 240,
  range = '30D',
  chartType = 'area',
  metric = 'revenue',
}: {
  bookings: Booking[];
  height?: number;
  range?: ChartTimeRange;
  chartType?: 'area' | 'bar';
  metric?: 'bookings' | 'revenue';
}) {
  const data = useMemo(() => buildAdminTimeSeries(bookings, range), [bookings, range]);
  const isRevenue = metric === 'revenue';

  return (
    <div data-testid="admin-booking-chart" className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height={height} minWidth={0} minHeight={height}>
        {chartType === 'bar' ? (
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#E6ECF5" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
              tickFormatter={(v) => (isRevenue ? `$${Math.round(v / 1000)}k` : String(v))}
            />
            <Tooltip
              cursor={{ fill: 'rgba(29, 91, 255, 0.06)' }}
              formatter={(value) => {
                const num = Number(value ?? 0);
                return isRevenue
                  ? [`$${num.toLocaleString('en-US')}`, 'Revenue']
                  : [num, 'Bookings'];
              }}
              contentStyle={{
                backgroundColor: '#0B1F4B',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                color: '#FFFFFF',
                fontSize: '12px',
                boxShadow: '0 12px 32px rgba(11,31,75,0.28)',
              }}
              itemStyle={{ color: '#FFFFFF', fontWeight: 600 }}
              labelStyle={{ color: '#94A3B8', marginBottom: 2 }}
            />
            <Bar
              dataKey={metric}
              name={isRevenue ? 'Revenue' : 'Bookings'}
              fill="#1D5BFF"
              radius={[8, 8, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="ypMetricFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1D5BFF" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#1D5BFF" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E6ECF5" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
              domain={[0, 'dataMax + 6']}
              tickFormatter={(v) => (isRevenue ? `$${Math.round(v / 1000)}k` : String(v))}
            />
            <Tooltip
              formatter={(value) => {
                const num = Number(value ?? 0);
                return isRevenue
                  ? [`$${num.toLocaleString('en-US')}`, 'Revenue']
                  : [num, 'Bookings'];
              }}
              contentStyle={{
                backgroundColor: '#0B1F4B',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                color: '#FFFFFF',
                fontSize: '12px',
                boxShadow: '0 12px 32px rgba(11,31,75,0.28)',
              }}
              itemStyle={{ color: '#FFFFFF', fontWeight: 600 }}
              labelStyle={{ color: '#94A3B8', marginBottom: 2 }}
            />
            <Area
              type="monotone"
              dataKey={metric}
              name={isRevenue ? 'Revenue' : 'Bookings'}
              stroke="#1D5BFF"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#ypMetricFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export function MiniSparkline({
  points,
  color = '#1D5BFF',
  id,
}: {
  points: number[];
  color?: string;
  id: string;
}) {
  const data = useMemo(
    () => points.map((value, idx) => ({ idx, value })),
    [points]
  );

  return (
    <div className="h-9 w-20 shrink-0" aria-hidden="true">
      <ResponsiveContainer width="100%" height={36} minWidth={0} minHeight={36}>
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.28} />
              <stop offset="95%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#spark-${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
