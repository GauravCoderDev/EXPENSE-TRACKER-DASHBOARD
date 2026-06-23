import React, { useState } from 'react';

// --- CUSTOM SVG DONUT CHART ---
export function DonutChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Filter out zero values and prepare data
  const chartData = data.filter(d => d.value > 0);
  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px', color: 'var(--text-muted)' }}>
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.4, marginBottom: '12px' }}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
        <p style={{ fontSize: '0.85rem' }}>No data available for this month</p>
      </div>
    );
  }

  // Circle dimensions
  const radius = 50;
  const cx = 100;
  const cy = 100;
  const circumference = 2 * Math.PI * radius; // ~314.16

  let accumulatedPercent = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '20px', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: '200px', height: '200px' }}>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ transform: 'rotate(-90deg)' }}>
          {/* Base circle background */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="transparent"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="14"
          />

          {chartData.map((item, idx) => {
            const percentage = item.value / total;
            const strokeLength = percentage * circumference;
            const strokeOffset = circumference - strokeLength + (accumulatedPercent * circumference);
            accumulatedPercent -= percentage;

            const isHovered = hoveredIdx === idx;

            return (
              <circle
                key={item.label}
                cx={cx}
                cy={cy}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? "20" : "14"}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                style={{
                  cursor: 'pointer',
                  transition: 'stroke-width 0.2s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.2s',
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        {/* Center Text Indicator */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none',
          width: '120px'
        }}>
          {hoveredIdx !== null ? (
            <>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                {chartData[hoveredIdx].label}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginTop: '2px', fontFamily: 'var(--font-heading)' }}>
                ₹{chartData[hoveredIdx].value.toFixed(2)}
              </div>
              <div style={{ fontSize: '0.7rem', color: chartData[hoveredIdx].color, fontWeight: 700, marginTop: '1px' }}>
                {((chartData[hoveredIdx].value / total) * 100).toFixed(1)}%
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>
                Total Spent
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginTop: '2px', fontFamily: 'var(--font-heading)' }}>
                ₹{total.toFixed(2)}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                {chartData.length} Categories
              </div>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '130px' }}>
        {chartData.map((item, idx) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '6px',
              backgroundColor: hoveredIdx === idx ? 'rgba(255,255,255,0.04)' : 'transparent',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }} />
              <span style={{ color: hoveredIdx === idx ? '#fff' : 'var(--text-muted)', fontWeight: hoveredIdx === idx ? 600 : 400 }}>
                {item.label}
              </span>
            </div>
            <span style={{ color: '#fff', fontWeight: 600, marginLeft: '12px' }}>
              ₹{item.value.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- CUSTOM SVG AREA TREND CHART ---
export function AreaTrendChart({ data = [] }) {
  const [activePoint, setActivePoint] = useState(null);

  if (data.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '250px', color: 'var(--text-muted)' }}>
        <p style={{ fontSize: '0.85rem' }}>No trend data available</p>
      </div>
    );
  }

  // Dimensions
  const viewWidth = 600;
  const viewHeight = 250;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartWidth = viewWidth - paddingLeft - paddingRight;
  const chartHeight = viewHeight - paddingTop - paddingBottom;

  const values = data.map(d => d.value);
  const maxVal = Math.max(...values, 100) * 1.15; // padding above highest point
  const minVal = 0;

  // Plotting coordinates mapping
  const points = data.map((d, i) => {
    const x = paddingLeft + (i / (data.length - 1)) * chartWidth;
    const y = viewHeight - paddingBottom - ((d.value - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  // Build path directions
  let linePath = '';
  let areaPath = '';

  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
    // Area closes at bottom bounds
    areaPath = `${linePath} L ${points[points.length - 1].x} ${viewHeight - paddingBottom} L ${points[0].x} ${viewHeight - paddingBottom} Z`;
  }

  // Horizontal Grid Lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
    const y = viewHeight - paddingBottom - ratio * chartHeight;
    const val = minVal + ratio * (maxVal - minVal);
    return { y, value: val };
  });

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg width="100%" height="250" viewBox={`0 0 ${viewWidth} ${viewHeight}`} preserveAspectRatio="xMidYMid meet">
        {/* Gradients */}
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.00" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-secondary)" />
          </linearGradient>
        </defs>

        {/* Grid lines & Y-Axis Labels */}
        {gridLines.map((line, idx) => (
          <g key={idx}>
            <line
              x1={paddingLeft}
              y1={line.y}
              x2={viewWidth - paddingRight}
              y2={line.y}
              stroke="rgba(255,255,255,0.04)"
              strokeDasharray="4 4"
            />
            <text
              x={paddingLeft - 8}
              y={line.y + 4}
              fill="var(--text-dim)"
              fontSize="10"
              textAnchor="end"
              fontFamily="var(--font-body)"
            >
              ₹{Math.round(line.value)}
            </text>
          </g>
        ))}

        {/* Shaded Area */}
        {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}

        {/* Core Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* X-Axis labels (only show selected points to keep clean) */}
        {points.map((p, i) => {
          // Show label if it's first, last, or every 4th element (decimation to prevent overlap)
          const showLabel = i === 0 || i === points.length - 1 || (points.length > 8 ? i % 4 === 0 : i % 2 === 0);
          return (
            showLabel && (
              <text
                key={i}
                x={p.x}
                y={viewHeight - paddingBottom + 18}
                fill="var(--text-dim)"
                fontSize="9"
                textAnchor="middle"
                fontFamily="var(--font-body)"
              >
                {p.label}
              </text>
            )
          );
        })}

        {/* Nodes for hovering */}
        {points.map((p, i) => (
          <g key={i}>
            {/* Larger transparent hover capture circle */}
            <circle
              cx={p.x}
              cy={p.y}
              r="12"
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setActivePoint({ ...p, index: i })}
              onMouseLeave={() => setActivePoint(null)}
            />
            {/* Visual small node */}
            <circle
              cx={p.x}
              cy={p.y}
              r={activePoint && activePoint.index === i ? "6" : "3.5"}
              fill={activePoint && activePoint.index === i ? "var(--color-secondary)" : "var(--color-primary)"}
              stroke="#fff"
              strokeWidth={activePoint && activePoint.index === i ? "2" : "1.5"}
              style={{
                pointerEvents: 'none',
                transition: 'r 0.15s ease, fill 0.15s, stroke-width 0.15s'
              }}
            />
          </g>
        ))}
      </svg>

      {/* Floating Hover Tooltip inside HTML overlay */}
      {activePoint && (
        <div
          className="chart-tooltip"
          style={{
            position: 'absolute',
            left: `${(activePoint.x / viewWidth) * 100}%`,
            top: `${(activePoint.y / viewHeight) * 100 - 30}%`,
            transform: 'translate(-50%, -100%)',
            transition: 'left 0.15s ease, top 0.15s ease',
          }}
        >
          <span className="tooltip-date">{activePoint.label}</span>
          <span className="tooltip-value">₹{activePoint.value.toFixed(2)}</span>
        </div>
      )}
    </div>
  );
}
