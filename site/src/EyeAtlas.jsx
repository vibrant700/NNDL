import React, { useState } from 'react'

const CX = 800, CY = 420
const TOP_Y = 126, BOT_Y = 714, LEFT_X = 68, RIGHT_X = 1532
const IRIS_R = 208, PUPIL_R = 124

// 12 showcase dishes (6 top, 6 bottom) with coordinates for outer wedges & labels
const TOP_XS = [LEFT_X, 378, 602, 800, 998, 1222, RIGHT_X]
const BAR_TONES = ['#b46a24', '#168068', '#3364b0', '#7353b8']

function outerWedgePath(i) {
  const isTop = i < 6
  const idx = isTop ? i : 11 - i // bottom goes right-to-left or left-to-right; let's index 6..11 left-to-right
  const k = isTop ? i : i - 6
  const yEdge = isTop ? TOP_Y : BOT_Y
  const xL = TOP_XS[k], xR = TOP_XS[k + 1]
  if (k === 0) return `M${CX} ${CY} L${LEFT_X} ${CY} L${LEFT_X} ${yEdge} L${xR} ${yEdge} Z`
  if (k === 5) return `M${CX} ${CY} L${xL} ${yEdge} L${RIGHT_X} ${yEdge} L${RIGHT_X} ${CY} Z`
  return `M${CX} ${CY} L${xL} ${yEdge} L${xR} ${yEdge} Z`
}

function labelPos(i) {
  const isTop = i < 6
  const k = isTop ? i : i - 6
  const x = (TOP_XS[k] + TOP_XS[k + 1]) / 2
  const xAdj = k === 0 ? x - 18 : k === 5 ? x + 18 : x
  return { x: xAdj, y: isTop ? 54 : 786, isTop }
}

function irisWedgePath(i) {
  // Top 6 span 180..360 deg (left to right), bottom 6 span 180..0 deg (left to right)
  const isTop = i < 6
  const k = isTop ? i : i - 6
  const a0Deg = isTop ? 180 + k * 30 : 180 - (k + 1) * 30
  const a1Deg = isTop ? 180 + (k + 1) * 30 : 180 - k * 30
  const a0 = (a0Deg * Math.PI) / 180
  const a1 = (a1Deg * Math.PI) / 180
  const x1 = CX + IRIS_R * Math.cos(a0), y1 = CY + IRIS_R * Math.sin(a0)
  const x2 = CX + IRIS_R * Math.cos(a1), y2 = CY + IRIS_R * Math.sin(a1)
  return `M${CX} ${CY} L${x1.toFixed(1)} ${y1.toFixed(1)} A${IRIS_R} ${IRIS_R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`
}

function outerImageBox(i) {
  const isTop = i < 6
  const k = isTop ? i : i - 6
  const xL = TOP_XS[k], xR = TOP_XS[k + 1]
  const w = Math.max(xR - xL + 80, 380)
  const h = 340
  const x = Math.min(Math.max((xL + xR) / 2 - w / 2, LEFT_X - 20), RIGHT_X - w + 20)
  const y = isTop ? TOP_Y - 12 : CY - 12
  return { x, y, w, h }
}

function irisImageBox(i) {
  const isTop = i < 6
  const k = isTop ? i : i - 6
  const midDeg = isTop ? 195 + k * 30 : 165 - k * 30
  const rad = (midDeg * Math.PI) / 180
  const r = (IRIS_R + PUPIL_R) * 0.52
  const cx = CX + r * Math.cos(rad), cy = CY + r * Math.sin(rad)
  const s = 175
  return { x: cx - s / 2, y: cy - s / 2, w: s, h: s }
}

export default function EyeAtlas({ en, taskLabels, colors }) {
  const [hover, setHover] = useState(null)
  const captions = window.DEMO_DATA.captions
  const dishes = captions.slice(0, 12)
  const activeDish = hover != null ? dishes[hover] : null
  const lp = hover != null ? labelPos(hover) : null
  const glintX = lp ? (lp.x - CX) * 0.036 : 0
  const glintY = lp ? (lp.y - CY) * 0.042 : 0

  return <div className="eye-atlas-wrap">
    <svg className={'eye-atlas' + (hover != null ? ' has-hover' : '')} viewBox="0 0 1600 836" role="region" aria-label={en ? 'Interactive Dish Atlas' : '交互式菜品视觉图谱'}>
      <defs>
        {/* Soft 4-side feather mask so outer photo mosaic fades smoothly into page */}
        <linearGradient id="ea-fade-x" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" />
          <stop offset="6.5%" stopColor="#fff" />
          <stop offset="93.5%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <linearGradient id="ea-fade-y" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" />
          <stop offset="7.5%" stopColor="#fff" />
          <stop offset="92.5%" stopColor="#fff" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
        <mask id="ea-outer-mask">
          <rect x={LEFT_X} y={TOP_Y} width={RIGHT_X - LEFT_X} height={BOT_Y - TOP_Y} fill="url(#ea-fade-x)" />
        </mask>
        <mask id="ea-outer-mask-y">
          <rect x={LEFT_X} y={TOP_Y} width={RIGHT_X - LEFT_X} height={BOT_Y - TOP_Y} fill="url(#ea-fade-y)" />
        </mask>

        {/* Sclera translucent wing gradient */}
        <linearGradient id="ea-sclera" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#dce8ea" stopOpacity="0.92" />
          <stop offset="22%" stopColor="#f4f8f9" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="78%" stopColor="#f4f8f9" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#dce8ea" stopOpacity="0.92" />
        </linearGradient>

        {/* Metallic bezel gradient */}
        <linearGradient id="ea-bezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3e7cf" />
          <stop offset="45%" stopColor="#9db3bd" />
          <stop offset="75%" stopColor="#e5cf9e" />
          <stop offset="100%" stopColor="#486472" />
        </linearGradient>

        {/* Deep glossy pupil gradient */}
        <radialGradient id="ea-pupil" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#264758" />
          <stop offset="48%" stopColor="#102532" />
          <stop offset="85%" stopColor="#07131c" />
          <stop offset="100%" stopColor="#040b10" />
        </radialGradient>

        {/* Specular glint */}
        <radialGradient id="ea-glint" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#dff5ff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* Almond eye outer clip */}
        <clipPath id="ea-almond-clip">
          <path d={`M96 ${CY} Q448 228 ${CX} 228 Q1152 228 1504 ${CY} Q1152 612 ${CX} 612 Q448 612 96 ${CY} Z`} />
        </clipPath>

        {/* Per-sector outer & iris clip paths */}
        {dishes.map((d, i) => (
          <React.Fragment key={d.id}>
            <clipPath id={`ea-out-${i}`}><path d={outerWedgePath(i)} /></clipPath>
            <clipPath id={`ea-iris-${i}`}><path d={irisWedgePath(i)} /></clipPath>
          </React.Fragment>
        ))}
      </defs>

      {/* LAYER 1: Outer 12-sector feathered photograph mosaic */}
      <g mask="url(#ea-outer-mask)">
        <g mask="url(#ea-outer-mask-y)">
          {dishes.map((d, i) => {
            const box = outerImageBox(i)
            const isCur = hover === i
            const path = outerWedgePath(i)
            return (
              <a key={d.id} href={`./playground.html?dish=${d.id}`} className={'ea-wedge' + (isCur ? ' current' : '')}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
                <g clipPath={`url(#ea-out-${i})`}>
                  <image href={d.image} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice"
                    className="ea-photo" style={{ transformOrigin: `${(box.x + box.w / 2).toFixed(0)}px ${(box.y + box.h / 2).toFixed(0)}px` }} />
                  <path d={path} className="ea-shade" />
                </g>
                <path d={path} className="ea-sep" />
              </a>
            )
          })}
        </g>
      </g>

      {/* LAYER 2: Almond Eye Frame (translucent sclera wings + subtle optical streamlines) */}
      <g className="ea-eye-frame" pointerEvents="none">
        <path d={`M96 ${CY} Q448 228 ${CX} 228 Q1152 228 1504 ${CY} Q1152 612 ${CX} 612 Q448 612 96 ${CY} Z`}
          fill="url(#ea-sclera)" stroke="#233c4b" strokeWidth="3.2" />
        <g clipPath="url(#ea-almond-clip)" fill="none">
          {/* Fine sweeping optical streamlines across the left and right wings */}
          {[-42, -26, -12, 0, 12, 26, 42].map((dy, k) => (
            <path key={k}
              d={`M96 ${CY} Q448 ${CY + dy * 2.1} ${CX} ${CY + dy * 1.4} Q1152 ${CY + dy * 2.1} 1504 ${CY}`}
              stroke={k % 2 === 0 ? '#2b6b7a' : '#c99b49'} strokeOpacity={k === 3 ? 0.32 : 0.22} strokeWidth={k === 3 ? 1.8 : 1.1} />
          ))}
        </g>
        <path d={`M114 ${CY} Q454 240 ${CX} 240 Q1146 240 1486 ${CY} Q1146 600 ${CX} 600 Q454 600 114 ${CY} Z`}
          fill="none" stroke="url(#ea-bezel)" strokeWidth="2.4" />
      </g>

      {/* LAYER 3: Central Circular Iris (12 matching inner photo wedges + precision tick bezel) */}
      <g>
        {/* Outer metallic ring */}
        <circle cx={CX} cy={CY} r={IRIS_R + 18} fill="#eef3f5" stroke="url(#ea-bezel)" strokeWidth="4" />
        {/* 120 precision ticks around iris */}
        <g transform={`translate(${CX} ${CY})`} pointerEvents="none">
          {Array.from({ length: 120 }, (_, i) => (
            <line key={i} transform={`rotate(${i * 3})`} x1="0" y1={-(IRIS_R + 2)} x2="0" y2={-(IRIS_R + (i % 5 === 0 ? 15 : 10))}
              stroke={BAR_TONES[Math.floor(i / 30) % 4]} strokeWidth={i % 5 === 0 ? 2.2 : 1.3} strokeOpacity={i % 5 === 0 ? 0.85 : 0.45} />
          ))}
        </g>
        {/* 12 inner iris photo wedges */}
        {dishes.map((d, i) => {
          const box = irisImageBox(i)
          const isCur = hover === i
          const path = irisWedgePath(i)
          return (
            <a key={'iris-' + d.id} href={`./playground.html?dish=${d.id}`} className={'ea-wedge ea-iris-w' + (isCur ? ' current' : '')}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              <g clipPath={`url(#ea-iris-${i})`}>
                <image href={d.image} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice" />
                <path d={path} className="ea-shade" />
              </g>
              <path d={path} className="ea-iris-sep" />
            </a>
          )
        })}
        <circle cx={CX} cy={CY} r={IRIS_R} fill="none" stroke="#1e3645" strokeWidth="2.5" pointerEvents="none" />
      </g>

      {/* LAYER 4: Glossy Central Pupil + Moving Specular Glint + Live Readout */}
      <g className="ea-pupil-core" onMouseEnter={() => setHover(null)}>
        <circle cx={CX} cy={CY} r={PUPIL_R + 5} fill="none" stroke="#ffe0a1" strokeOpacity="0.65" strokeWidth="2" />
        <circle cx={CX} cy={CY} r={PUPIL_R} fill="url(#ea-pupil)" stroke="#3e6478" strokeWidth="2.4" />
        <g style={{ transform: `translate(${glintX.toFixed(1)}px, ${glintY.toFixed(1)}px)`, transition: 'transform .26s cubic-bezier(.2,.75,.2,1)' }} pointerEvents="none">
          <ellipse cx={CX - 46} cy={CY - 48} rx="26" ry="18" transform={`rotate(-32 ${CX - 46} ${CY - 48})`} fill="url(#ea-glint)" />
          <circle cx={CX - 54} cy={CY - 54} r="5.5" fill="#ffffff" fillOpacity="0.92" />
        </g>

        {activeDish ? (
          <g className="ea-readout" pointerEvents="none">
            <text x={CX} y={CY - 12} fontSize="34" fontWeight="680" fill="#ffffff">{en ? activeDish.name : activeDish.zh}</text>
            <text x={CX} y={CY + 24} fontSize="19" fontWeight="500" fill="#d3e6f0">{en ? activeDish.zh : activeDish.name}</text>
            <text x={CX} y={CY + 58} fontSize="16" fontWeight="600" fill="#ffda94">{en ? 'Open in Playground →' : '点击查看样例对比 →'}</text>
          </g>
        ) : (
          <g className="ea-readout" pointerEvents="none">
            <text x={CX} y={CY - 12} fontSize="76" fontWeight="680" letterSpacing="-3" fill="#ffffff">4</text>
            <text x={CX} y={CY + 28} fontSize="24" fontWeight="520" fill="#e2eef4">{en ? 'Core Tasks' : '项核心任务'}</text>
            <text x={CX} y={CY + 62} fontSize="16.5" fontWeight="580" fill="#ffda94">Food500Cap · Nutrition5k</text>
          </g>
        )}
      </g>

      {/* LAYER 5: Top 6 & Bottom 6 Labels + Segmented Mini-Bars */}
      {dishes.map((d, i) => {
        const pos = labelPos(i)
        const isCur = hover === i
        const bars = 6 + ((d.id * 7) % 8)
        const tone = BAR_TONES[i % 4]
        const barW = bars * 6 - 2
        const barY = pos.isTop ? pos.y + 18 : pos.y - 34
        return (
          <a key={'lbl-' + d.id} href={`./playground.html?dish=${d.id}`} className={'ea-label' + (isCur ? ' current' : '')}
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
            <text x={pos.x} y={pos.y} textAnchor="middle" fontSize="21" fontWeight={isCur ? '700' : '580'}>
              {en ? d.name : d.zh}
            </text>
            <g transform={`translate(${(pos.x - barW / 2 - 12).toFixed(1)}, ${barY})`}>
              {Array.from({ length: bars }, (_, b) => (
                <rect key={b} x={b * 6} y="0" width="3.8" height="12" rx="1" fill={tone} fillOpacity={0.35 + (b / bars) * 0.65} />
              ))}
              <text x={barW + 7} y="10.5" fontSize="14.5" fontWeight="600" fill="#475569" textAnchor="start">
                {String(i + 1).padStart(2, '0')}
              </text>
            </g>
          </a>
        )
      })}
    </svg>

    <div className="atlas-foot">
      <div className="atlas-tags">
        {taskLabels(en).map((v, i) => (
          <a key={v} href={'./playground.html?task=' + i}>
            <span><i style={{ background: colors[i] }} />{v}</span>
          </a>
        ))}
      </div>
      <span className="ea-hint">{en ? 'Hover any sector to focus · Click to inspect in Playground' : '悬停任意扇区聚焦菜品 · 点击进入 Playground 对比'}</span>
    </div>
  </div>
}
