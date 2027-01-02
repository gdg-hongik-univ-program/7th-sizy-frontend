import { useEffect, useState } from 'react'
import { StretchLogo } from './Logo.jsx'
import './Home.css'

function Home() {
  const [stretched, setStretched] = useState(false)
  // 로고를 누를 때마다 늘어나는 움직임을 다시 보여준다. 처음에는 저절로 한 번 보여준다.
  const [playCount, setPlayCount] = useState(0)

  useEffect(() => {
    const delay = playCount === 0 ? 500 : 0
    const start = setTimeout(() => setStretched(true), delay)
    const end = setTimeout(() => setStretched(false), delay + 2000)
    return () => {
      clearTimeout(start)
      clearTimeout(end)
    }
  }, [playCount])

  return (
    <main className="home">
      <h1>
        <button
          type="button"
          className="home-logo"
          aria-label="SIZY"
          onClick={() => setPlayCount((count) => count + 1)}
        >
          <StretchLogo stretched={stretched} />
        </button>
      </h1>
      <p>sized for you.</p>
      <a className="button home-start" href="#/body">
        시작하기
      </a>
    </main>
  )
}

export default Home
