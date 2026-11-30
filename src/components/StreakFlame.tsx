import { todayKey } from '../lib/session'

interface StreakFlameProps {
  dayStreak: number
  practicedToday: boolean
  weekly?: { key: string; practiced: boolean }[]
  size?: 'sm' | 'md' | 'lg'
  showWeek?: boolean
}

const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

function weekdayLabel(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  // JS: 0=Sun → map to mon-first index
  const i = (d.getDay() + 6) % 7
  return WEEKDAYS[i]
}

export function StreakFlame({
  dayStreak,
  practicedToday,
  weekly = [],
  size = 'md',
  showWeek = false,
}: StreakFlameProps) {
  const lit = dayStreak > 0 && (practicedToday || dayStreak > 0)
  const cold = dayStreak === 0
  const dim = dayStreak > 0 && !practicedToday

  return (
    <div className={`streak streak-${size}${cold ? ' cold' : ''}${dim ? ' dim' : ''}`}>
      <div className="streak-main" title={cold ? 'Серия погасла — займитесь сегодня' : `Серия: ${dayStreak}`}>
        <div className={`flame-wrap${lit && practicedToday ? ' live' : ''}`} aria-hidden>
          <svg className="flame-svg" viewBox="0 0 64 84" fill="none">
            <defs>
              <linearGradient id="flameHot" x1="32" y1="8" x2="32" y2="78" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFE566" />
                <stop offset="0.45" stopColor="#FF9F1A" />
                <stop offset="1" stopColor="#FF4D00" />
              </linearGradient>
              <linearGradient id="flameCore" x1="32" y1="36" x2="32" y2="78" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFF6C8" />
                <stop offset="1" stopColor="#FFB020" />
              </linearGradient>
              <linearGradient id="flameCold" x1="32" y1="8" x2="32" y2="78" gradientUnits="userSpaceOnUse">
                <stop stopColor="#B8C4D4" />
                <stop offset="1" stopColor="#7E8FA3" />
              </linearGradient>
            </defs>
            <path
              className="flame-outer"
              d="M32 6C28 18 14 28 14 48c0 14 10 26 18 26s18-12 18-26C50 28 36 18 32 6Z"
              fill={cold ? 'url(#flameCold)' : 'url(#flameHot)'}
            />
            {!cold && (
              <path
                className="flame-inner"
                d="M32 38c-2.5 7-9 12-9 20 0 7 4.5 12 9 12s9-5 9-12c0-8-6.5-13-9-20Z"
                fill="url(#flameCore)"
              />
            )}
          </svg>
        </div>
        <div className="streak-count">
          <strong>{dayStreak}</strong>
          <span>серия</span>
        </div>
      </div>

      {showWeek && weekly.length > 0 && (
        <div className="streak-week" aria-label="Практика за неделю">
          {weekly.map((d) => {
            const isToday = d.key === todayKey()
            return (
              <div key={d.key} className={`streak-day${d.practiced ? ' on' : ''}${isToday ? ' today' : ''}`}>
                <i />
                <span>{weekdayLabel(d.key)}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
