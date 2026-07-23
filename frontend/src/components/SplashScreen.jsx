import { useEffect, useState } from 'react'

const NUM_PARTICLES = 22

export default function SplashScreen({ onFinish }) {
  const [phase, setPhase] = useState('enter') // enter | hold | exit

  useEffect(() => {
    // hold for 5s then fade out
    const holdTimer = setTimeout(() => setPhase('exit'), 5000)
    // unmount after exit animation completes (5s hold + 0.8s fade)
    const doneTimer = setTimeout(() => onFinish?.(), 5800)
    return () => {
      clearTimeout(holdTimer)
      clearTimeout(doneTimer)
    }
  }, [onFinish])

  return (
    <div
      className={`splash-root ${phase}`}
      onClick={() => { setPhase('exit'); setTimeout(() => onFinish?.(), 800) }}
    >
      {/* Animated gradient background */}
      <div className="splash-bg" />

      {/* Floating particles */}
      {Array.from({ length: NUM_PARTICLES }).map((_, i) => (
        <span
          key={i}
          className="splash-particle"
          style={{
            '--x': `${Math.random() * 100}%`,
            '--y': `${Math.random() * 100}%`,
            '--d': `${Math.random() * 8 - 4}px`,
            '--dur': `${2.5 + Math.random() * 3}s`,
            '--delay': `${Math.random() * 2}s`,
            '--size': `${4 + Math.random() * 8}px`,
            '--op': Math.random() * 0.5 + 0.2,
          }}
        />
      ))}

      {/* Grid overlay */}
      <div className="splash-grid" />

      {/* 3D scene wrapper */}
      <div className="splash-scene">
        {/* Outer orbit ring */}
        <div className="orbit-ring orbit-ring-outer">
          <div className="orbit-dot" />
        </div>
        <div className="orbit-ring orbit-ring-mid">
          <div className="orbit-dot orbit-dot-2" />
        </div>

        {/* Central 3D cube / logo block */}
        <div className="cube-wrapper">
          <div className="cube">
            <div className="cube-face cube-front">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div className="cube-face cube-back">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div className="cube-face cube-right">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <div className="cube-face cube-left">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div className="cube-face cube-top" />
            <div className="cube-face cube-bottom" />
          </div>
        </div>
      </div>

      {/* Text content */}
      <div className="splash-content">
        <div className="splash-logo-text">
          <span className="logo-talent">Work</span><span className="logo-flow">Nest</span>
        </div>
        <p className="splash-tagline">AI-Powered HR Recruitment Platform</p>
        <div className="splash-pills">
          <span className="pill">Job Management</span>
          <span className="pill">Applicant Tracking</span>
          <span className="pill">Interview Scheduling</span>
        </div>
      </div>

      {/* Bottom progress bar */}
      <div className="splash-progress">
        <div className="splash-progress-bar" />
      </div>

      <p className="splash-skip">Click anywhere to skip</p>
    </div>
  )
}
