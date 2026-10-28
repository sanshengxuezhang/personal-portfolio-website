import { useEffect, useState } from 'react'

export const MOBILE_QUERY = '(max-width: 768px), (max-height: 500px) and (max-width: 1024px)'

export default function useMobileLayout() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const update = () => setMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return mobile
}
