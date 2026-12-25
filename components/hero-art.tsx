// One plant, five videos: each vertical frame is a later, taller stage of growth.
const G = "#1f6b45", D = "#0f4a31", BARK = "#6b4a35", CORAL = "#ff5c39";
const sky = [["#ffd9b8", "#ffb99a"], ["#ffe6b5", "#ffcf8f"], ["#d9efe3", "#a9dcd0"], ["#bfe3ee", "#8cc9dd"], ["#fff0cf", "#ffc27a"]];
const hill = ["#c96f4f", "#d99a4e", "#5fae86", "#3f9a76", "#2f8a5e"];
const H = [196, 262, 332, 410, 500], W = 116, STEP = 128, BASE = 520;

const leaf = (x: number, y: number, s: number, dir: 1 | -1, c = G) =>
  <path d={`M${x} ${y}c${dir * 8 * s} ${-16 * s} ${dir * 26 * s} ${-18 * s} ${dir * 34 * s} ${-12 * s}c${-dir * 4 * s} ${14 * s} ${-dir * 20 * s} ${20 * s} ${-dir * 34 * s} ${12 * s}z`} fill={c} />;
const crown = (cx: number, cy: number, r: number) => <g>
  <path d={`M${cx - r} ${cy + r * .35}a${r * .52} ${r * .52} 0 0 1 ${r * .3} ${-r * .8}a${r * .62} ${r * .62} 0 0 1 ${r * 1.15} ${-r * .25}a${r * .55} ${r * .55} 0 0 1 ${r * .5} ${r * 1.05}a${r * .5} ${r * .5} 0 0 1 ${-r * .55} ${r * .45}h${-r * .95}a${r * .42} ${r * .42} 0 0 1 ${-r * .45} ${-r * .45}z`} fill={G} />
  <path d={`M${cx + r * .1} ${cy + r * .8}c${r * .5} ${-r * .1} ${r * .7} ${-r * .7} ${r * .45} ${-r * 1.35}a${r * .55} ${r * .55} 0 0 1 ${r * .4} ${r * .9}a${r * .5} ${r * .5} 0 0 1 ${-r * .55} ${r * .45}z`} fill={D} />
</g>;

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 640 540" role="img" aria-label="Five vertical video frames, each taller than the last, showing a seedling growing into a fruiting tree">
      <defs>
        {sky.map(([a, b], i) => <linearGradient key={i} id={`sky${i}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={b} /><stop offset="1" stopColor={a} /></linearGradient>)}
        {H.map((h, i) => <clipPath key={i} id={`f${i}`}><rect x={i * STEP} y={BASE - h} width={W} height={h} rx="14" /></clipPath>)}
      </defs>
      {H.map((h, i) => {
        const x = i * STEP, y = BASE - h, m = x + W / 2, g = BASE - 58;
        return (
          <g key={i}>
            <rect x={x + 6} y={y + 10} width={W} height={h} rx="14" fill="#062a1f" />
            <g clipPath={`url(#f${i})`}>
              <rect x={x} y={y} width={W} height={h} fill={`url(#sky${i})`} />
              <circle cx={x + 88 - i * 11} cy={y + 46 + i * 5} r={15 + i * 2} fill="#fff8e6" />
              <path d={`M${x} ${g - 26 - i * 9}q34 ${-26 - i * 5} 66 ${-2}t60 -8V${BASE}H${x}z`} fill={hill[i]} opacity=".5" />
              <path d={`M${x} ${g + 2}q58 -20 ${W} 2V${BASE}H${x}z`} fill={hill[i]} />
              <ellipse cx={m + 14} cy={g + 3} rx={12 + i * 9} ry={3 + i} fill="#062a1f" opacity=".3" />
              {i === 0 && <><path d={`M${m} ${g}v-26`} stroke={D} strokeWidth="4" />{leaf(m, g - 22, .75, 1)}{leaf(m, g - 22, .75, -1, D)}</>}
              {i === 1 && <><path d={`M${m} ${g}q-4 -40 0 -74`} stroke={D} strokeWidth="5" fill="none" />{[[20, 1], [36, -1], [52, 1], [68, -1]].map(([d, s], k) => <g key={k}>{leaf(m, g - d, .95 - k * .08, s as 1 | -1, k % 2 ? D : G)}</g>)}</>}
              {i === 2 && <><path d={`M${m - 4} ${g + 2}l2 -90h4l3 90z`} fill={BARK} />{leaf(m, g - 44, .7, 1)}{crown(m, g - 106, 36)}</>}
              {i === 3 && <><path d={`M${m - 7} ${g + 3}l4 -120h6l5 120z`} fill={BARK} /><path d={`M${m} ${g - 70}l20 -30`} stroke={BARK} strokeWidth="5" />{crown(m - 6, g - 146, 42)}</>}
              {i === 4 && <>
                <path d={`M${m - 12} ${g + 5}q9 -70 5 -170h14q-2 100 9 170z`} fill={BARK} /><path d={`M${m + 4} ${g + 4}q-3 -90 1 -168h3q-2 100 8 168z`} fill="#4d3426" />
                {crown(m - 6, g - 188, 43)}{crown(m - 2, g - 242, 38)}
                {[[-32, -184], [-8, -170], [18, -190], [-16, -216], [18, -240], [-8, -262], [30, -214]].map(([a, b], k) => <g key={k}><circle cx={m + a} cy={g + b} r="7.5" fill={CORAL} /><circle cx={m + a - 2.4} cy={g + b - 2.6} r="2.2" fill="#ffc3b2" /></g>)}
              </>}
              <rect x={x + 12} y={BASE - 18} width={W - 24} height="4" rx="2" fill="#fff" opacity=".45" />
              <rect x={x + 12} y={BASE - 18} width={(W - 24) * (i + 1) / 5} height="4" rx="2" fill="#fff" />
              <circle cx={x + 12 + (W - 24) * (i + 1) / 5} cy={BASE - 16} r="5" fill="#fff" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
