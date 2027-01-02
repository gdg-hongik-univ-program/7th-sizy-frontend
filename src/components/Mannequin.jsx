import { useId } from 'react'

const SKIN = '#f1f1f1'
const LINE = '#c4c4c4'
const CLOTH = '#d6d6d6'
const SHADE = '#cfcfcf'

// 점들을 부드러운 곡선으로 잇는다
function smooth(points) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p}`
      const a = points[i - 1]
      const before = points[i - 2] ?? a
      const after = points[i + 1] ?? p
      const c1 = [a[0] + (p[0] - before[0]) / 6, a[1] + (p[1] - before[1]) / 6]
      const c2 = [p[0] - (after[0] - a[0]) / 6, p[1] - (after[1] - a[1]) / 6]
      return `C${c1} ${c2} ${p}`
    })
    .join('')
}

const mirror = (points) => points.map(([x, y]) => [-x, y])

export default function Mannequin({ body }) {
  const clipId = `body-${useId().replace(/\W/g, '')}`
  const female = body.gender === 'f'
  const h = body.height

  // 1cm를 몇 픽셀로 그릴지. 몸 가운데가 x=0, 어깨 높이가 y=0
  const scale = 500 / (h * 1.04)
  const toScreen = ([x, y]) => [
    +(210 + x * scale).toFixed(1),
    +(14 + (h * 0.18 + y) * scale).toFixed(1),
  ]
  const curve = (points) => smooth(points.map(toScreen))

  // 가운데에서 옆까지의 폭 (둘레 × 0.18)
  const shoulder = body.shoulder / 2
  const chest = body.chest * 0.18
  const waist = body.waist * 0.18
  const hip = body.hip * 0.18
  const neck = female ? 4.6 : 5.6

  // 몸통과 다리: 오른쪽만 찍고 왼쪽은 뒤집는다
  const ankle = hip * 0.45
  const right = [
    [neck, -11],
    [neck, -6],
    [neck + 3.5, -2.6],
    [shoulder - 4, 0],
    [shoulder - 1.5, 3],
    [Math.max(chest, shoulder - 5), 12],
    [chest, 20],
    [(chest + waist) / 2, 29],
    [waist, h * 0.225],
    [hip * 0.97, h * 0.295],
    [hip, h * 0.345],
    [hip * 0.95, h * 0.42],
    [hip * 0.74, h * 0.545],
    [hip * 0.76, h * 0.61],
    [ankle + 2.9, h * 0.75],
    [ankle + 3, h * 0.79],
    [ankle + 7, h * 0.828],
    [ankle + 4.5, h * 0.843],
    [ankle - 1, h * 0.836],
    [ankle - 2.6, h * 0.79],
    [ankle - 2.4, h * 0.75],
    [hip * 0.15, h * 0.62],
    [hip * 0.17, h * 0.545],
    [hip * 0.05, h * 0.42],
    [0, h * 0.372],
  ]
  const torso = curve([...right, ...mirror(right).reverse().slice(1)]) + 'Z'

  // 팔: 어깨에서 비스듬히 내려간다. along은 팔 방향, side는 팔 두께 방향 (cm)
  const angle = (15 * Math.PI) / 180
  const thin = female ? 0.85 : 1
  const at = (along, side) => [
    shoulder - 4 + Math.sin(angle) * along + Math.cos(angle) * side * thin,
    3 + Math.cos(angle) * along - Math.sin(angle) * side * thin,
  ]
  const L = body.arm
  const arm = [
    [shoulder - 8, 0.2],
    [shoulder - 4, 0.3],
    [shoulder - 0.8, 2.2],
    at(7, 4.6),
    at(L * 0.25, 4.5),
    at(L * 0.5, 3.7),
    at(L * 0.64, 3.9),
    at(L * 0.97, 2.4),
    at(L + 6, 3.6),
    at(L + 13, 2.8),
    at(L + 17, 0.8),
    at(L + 12, -0.6),
    at(L + 9, -1.2),
    at(L + 11, -3.4),
    at(L + 8.5, -4.4),
    at(L + 3, -3),
    at(L * 0.97, -2.3),
    at(L * 0.64, -3.6),
    at(L * 0.5, -3.3),
    at(L * 0.25, -4),
    [chest - 5, 20],
  ]
  const arms = [curve(arm) + 'Z', curve(mirror(arm)) + 'Z']

  // 머리
  const faceY = -h * 0.1
  const faceHalf = [[0, faceY - 11.5], [6, faceY - 9], [7.6, faceY - 2], [6.6, faceY + 5], [3.4, faceY + 9.6], [0, faceY + 10.8]]
  const face = curve([...faceHalf, ...mirror(faceHalf).reverse().slice(1)]) + 'Z'
  const ear = [[7.2, faceY - 2], [8.8, faceY - 2.6], [8.6, faceY + 1], [7, faceY + 2.6]]
  const hair = female
    ? [[-7.8, faceY + 7], [-9, faceY - 2], [-7, faceY - 10], [0, faceY - 13], [7, faceY - 10], [9, faceY - 2], [7.8, faceY + 7], [6.8, faceY], [4.4, faceY - 5.6], [-1.5, faceY - 7.4], [-5.4, faceY - 4.4], [-6.8, faceY]]
    : [[-7.7, faceY - 1], [-8.3, faceY - 7], [-5, faceY - 12.4], [1, faceY - 13.2], [6.8, faceY - 11], [8.3, faceY - 6], [7.7, faceY - 1], [6.4, faceY - 5], [2.5, faceY - 6.2], [-2, faceY - 5.4], [-6, faceY - 5.6]]

  const parts = [...arms, torso, face, curve(ear) + 'Z', curve(mirror(ear)) + 'Z']
  const [left, pantsTop] = toScreen([-60, h * 0.25])
  const [, pantsBottom] = toScreen([0, h * 0.415])

  // 여성 상의: 목선 → 어깨끈 → 옆선
  const topHalf = [[0, 12.5], [5, 11], [8.2, 6], [9, -1], [12, 0], [12.4, 8], [chest + 1, 16], [chest + 1, 27], [0, 28.5]]
  const tankTop = curve([...topHalf, ...mirror(topHalf).reverse().slice(1)]) + 'Z'

  // 옅은 음영: [x, y, 가로, 세로]
  const shades = [[0, 11, 1.4, 7], [hip * 0.45, h * 0.55, 4.5, 4], [-hip * 0.45, h * 0.55, 4.5, 4], [0, -6, 4, 3]]

  return (
    <svg viewBox="0 0 420 530" width="420" height="530" role="img" aria-label="내 체형 마네킹">
      <defs>
        <clipPath id={clipId}>
          <path d={torso} />
        </clipPath>
        <filter id={`${clipId}-blur`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* 윤곽선을 먼저 그리고 그 위를 칠하면, 팔과 몸통 사이에 선이 안 생긴다 */}
      {parts.map((d, i) => (
        <path key={`line-${i}`} d={d} fill="none" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      ))}
      {parts.map((d, i) => (
        <path key={`fill-${i}`} d={d} fill={SKIN} />
      ))}

      {/* 음영과 속옷은 몸 밖으로 나가지 않게 자른다 */}
      <g clipPath={`url(#${clipId})`}>
        <g filter={`url(#${clipId}-blur)`} fill={SHADE} opacity="0.35">
          {shades.map(([x, y, rx, ry], i) => {
            const [cx, cy] = toScreen([x, y])
            return <ellipse key={i} cx={cx} cy={cy} rx={rx * scale} ry={ry * scale} />
          })}
        </g>
        <rect x={left} y={pantsTop} width={120 * scale} height={pantsBottom - pantsTop} fill={CLOTH} />
        {female && <path d={tankTop} fill={CLOTH} />}
      </g>

      <path d={face} fill={SKIN} stroke={LINE} strokeWidth="1.2" />
      <path d={curve(hair) + 'Z'} fill="#e2e2e2" stroke={LINE} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}
