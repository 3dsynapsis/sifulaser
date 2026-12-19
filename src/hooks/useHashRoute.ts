import { useEffect, useState } from 'react'

export type Route =
  | 'home'
  | 'simulator'
  | 'boxmaker'
  | 'tray'
  | 'box3d'
  | 'pinggan'
  | 'clicker'
  | 'puzzle'
  | 'text'
  | 'stand'
  | 'qr'
  | 'adjust'
  | 'converter'
  | 'uvprint'
  | 'uvfile'
  | 'keychainuv'
  | 'uvplak'
  | 'lasercut'
  | 'topper'
  | 'keychain'
  | 'rehal'
  | 'tag'
  | 'plakbox'
  | 'maintenance'
  | 'troubleshoot'
  | 'weekly'
  | 'yearly'
  | 'wifi'
  | 'chiller'
  | 'kedai'
  | 'blog'
  | 'kelasweb'
  | 'pakej'
  | 'bayar'
  | 'about'
  | 'admin'

const parseRoute = (hash: string): Route => {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  // Blog ada pautan dalam untuk setiap episod (#/blog/81).
  if (path === 'blog' || path.startsWith('blog/')) return 'blog'
  // Kelas Website AI: senarai modul. Pautan lama #/kelas-web/modul-1 (halaman
  // modul yang sudah dibuang) jatuh ke senarai yang sama.
  if (path === 'kelas-web' || path.startsWith('kelas-web/')) return 'kelasweb'
  switch (path) {
    case 'simulator':
      return 'simulator'
    case 'boxmaker':
      return 'boxmaker'
    case 'tray':
      return 'tray'
    case 'box3d':
      return 'box3d'
    case 'pinggan':
      return 'pinggan'
    case 'clicker':
      return 'clicker'
    case 'puzzle':
      return 'puzzle'
    case 'text':
      return 'text'
    case 'stand':
      return 'stand'
    case 'qr':
      return 'qr'
    case 'adjust':
      return 'adjust'
    case 'converter':
      return 'converter'
    case 'uvprint':
      return 'uvprint'
    case 'uvfile':
      return 'uvfile'
    case 'keychainuv':
      return 'keychainuv'
    case 'uvplak':
      return 'uvplak'
    case 'lasercut':
      return 'lasercut'
    case 'topper':
      return 'topper'
    case 'keychain':
      return 'keychain'
    case 'rehal':
      return 'rehal'
    case 'tag':
      return 'tag'
    case 'plakbox':
      return 'plakbox'
    case 'maintenance':
      return 'maintenance'
    case 'troubleshoot':
      return 'troubleshoot'
    case 'kedai':
      return 'kedai'
    case 'weekly':
      return 'weekly'
    case 'yearly':
      return 'yearly'
    case 'wifi':
      return 'wifi'
    case 'chiller':
      return 'chiller'
    case 'pakej':
      return 'pakej'
    case 'bayar':
      return 'bayar'
    case 'about':
      return 'about'
    case 'admin':
      return 'admin'
    default:
      return 'home'
  }
}

export const useHashRoute = (): Route => {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}
