const PATHS = {
  s: 'M560 198H270A72 72 0 0 0 256.82 340.78L463.18 379.22A72 72 0 0 1 450 522H160',
  i: 'M686 160V560',
  z: 'M812 198H1102A72 72 0 0 1 1115.18 340.78L908.82 379.22A72 72 0 0 0 922 522H1212',
  y: 'M1338 160V450A72 72 0 0 0 1480.78 463.18L1519.22 256.82A72 72 0 0 1 1662 270V768',
}

// letters에 적은 글자를 그린다. 색은 글자색(currentColor)을, 크기는 CSS의 height를 따른다.
function Letters({ letters, x, width, ...props }) {
  return (
    <svg
      viewBox={`${x} 160 ${width} 608`}
      fill="none"
      stroke="currentColor"
      strokeWidth="76"
      {...props}
    >
      {[...letters].map((letter) => (
        <path key={letter} d={PATHS[letter]} />
      ))}
    </svg>
  )
}

// SIZY 로고
function Logo({ className }) {
  return (
    <Letters
      letters="sizy"
      x={160}
      width={1540}
      className={className}
      role="img"
      aria-label="SIZY"
    />
  )
}

const EXTRA_COUNT = 10

// Z와 Y 사이에 작은 z가 늘어나는 로고. 버튼 안에 쓰며, 이름은 버튼의 aria-label로 읽힌다.
export function StretchLogo({ stretched }) {
  return (
    <span className={stretched ? 'stretch-logo on' : 'stretch-logo'} aria-hidden="true">
      <Letters letters="siz" x={160} width={1052} />
      {Array.from({ length: EXTRA_COUNT }, (_, order) => (
        <span key={order} className="extra" style={{ '--order': order }}>
          <Letters letters="z" x={724} width={488} />
        </span>
      ))}
      <Letters letters="y" x={1212} width={488} />
    </span>
  )
}

export default Logo
