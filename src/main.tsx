import { StrictMode, Suspense, lazy, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { HomePage } from './pages/HomePage'
import { BoxMakerPage } from './pages/BoxMakerPage'
import { TrayPage } from './pages/TrayPage'
import { Box3dPage } from './pages/Box3dPage'
import { PingganPage } from './pages/PingganPage'
import { ClickerPage } from './pages/ClickerPage'
import { PuzzlePage } from './pages/PuzzlePage'
import { TextEngraverPage } from './pages/TextEngraverPage'
import { StandPage } from './pages/StandPage'
import { QrPage } from './pages/QrPage'
import { AdjustPage } from './pages/AdjustPage'
import { ConverterPage } from './pages/ConverterPage'
import { UvPrintPage } from './pages/UvPrintPage'
import { UvFilePage } from './pages/UvFilePage'
import { KeychainUvPage } from './pages/KeychainUvPage'
import { UvPlakPage } from './pages/UvPlakPage'
import { LaserCutPage } from './pages/LaserCutPage'
import { TopperPage } from './pages/TopperPage'
import { KeychainPage } from './pages/KeychainPage'
import { RehalPage } from './pages/RehalPage'
import { TagPage } from './pages/TagPage'
import { PlakBoxPage } from './pages/PlakBoxPage'
import { MaintenancePage } from './pages/MaintenancePage'
import { MaintenanceChooserPage } from './pages/MaintenanceChooserPage'
import { TroubleshootingPage } from './pages/TroubleshootingPage'
import { AboutPage } from './pages/AboutPage'
import { BlogPage } from './pages/BlogPage'
import { PlansPage } from './pages/PlansPage'
import { AdminPage } from './pages/AdminPage'
import { PaymentPage } from './pages/PaymentPage'
import { LockedNotice } from './components/LockedNotice'
import {
  WEEKLY_GUIDE,
  YEARLY_GUIDE,
  WIFI_GUIDE,
  CHILLER_GUIDE,
  type MaintenanceGuideData,
} from './data/maintenance'
import { AuthProvider, useAuth } from './lib/auth'
import { canAccessMaintenance } from './lib/access'
import { useHashRoute } from './hooks/useHashRoute'
import './index.css'

// Dimuat secara malas: hanya peserta kelas yang membukanya, dan 95% pelawat
// datang dari telefon ke halaman utama - mereka tidak perlu memuat turunnya.
const KelasWebPage = lazy(() =>
  import('./pages/KelasWebPage').then((mod) => ({ default: mod.KelasWebPage })),
)

const CenteredShell = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-canvas">
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 py-8">
      {children}
    </div>
  </div>
)

/** Panduan maintenance adalah kandungan berbayar. */
const MaintenanceRoute = ({ guide }: { guide: MaintenanceGuideData }) => {
  const { paid, loading } = useAuth()

  if (loading) {
    return (
      <CenteredShell>
        <div className="card h-40 animate-pulse" />
      </CenteredShell>
    )
  }

  if (!canAccessMaintenance(paid)) {
    return (
      <CenteredShell>
        <LockedNotice what="Panduan maintenance dibuka" />
      </CenteredShell>
    )
  }

  return <MaintenancePage guide={guide} />
}

/** SOP Troubleshooting juga kandungan berbayar. */
const TroubleshootingRoute = () => {
  const { paid, loading } = useAuth()

  if (loading) {
    return (
      <CenteredShell>
        <div className="card h-40 animate-pulse" />
      </CenteredShell>
    )
  }

  if (!canAccessMaintenance(paid)) {
    return (
      <CenteredShell>
        <LockedNotice what="SOP Troubleshooting dibuka" />
      </CenteredShell>
    )
  }

  return <TroubleshootingPage />
}

const Root = () => {
  const route = useHashRoute()
  switch (route) {
    case 'simulator':
      return <App />
    case 'boxmaker':
      return <BoxMakerPage />
    case 'tray':
      return <TrayPage />
    case 'box3d':
      return <Box3dPage />
    case 'pinggan':
      return <PingganPage />
    case 'clicker':
      return <ClickerPage />
    case 'plakbox':
      return <PlakBoxPage />
    case 'puzzle':
      return <PuzzlePage />
    case 'text':
      return <TextEngraverPage />
    case 'stand':
      return <StandPage />
    case 'qr':
      return <QrPage />
    case 'adjust':
      return <AdjustPage />
    case 'converter':
      return <ConverterPage />
    case 'uvprint':
      return <UvPrintPage />
    case 'uvfile':
      return <UvFilePage />
    case 'keychainuv':
      return <KeychainUvPage />
    case 'uvplak':
      return <UvPlakPage />
    case 'lasercut':
      return <LaserCutPage />
    case 'topper':
      return <TopperPage />
    case 'keychain':
      return <KeychainPage />
    case 'rehal':
      return <RehalPage />
    case 'tag':
      return <TagPage />
    case 'maintenance':
      return <MaintenanceChooserPage />
    case 'troubleshoot':
      return <TroubleshootingRoute />
    // Kedai kini sebahagian daripada About Me; pautan lama dikekalkan.
    case 'kedai':
      return <AboutPage />
    case 'blog':
      return <BlogPage />
    case 'kelasweb':
      return (
        <Suspense
          fallback={
            <CenteredShell>
              <div className="card h-40 animate-pulse" />
            </CenteredShell>
          }
        >
          <KelasWebPage />
        </Suspense>
      )
    case 'weekly':
      return <MaintenanceRoute guide={WEEKLY_GUIDE} />
    case 'yearly':
      return <MaintenanceRoute guide={YEARLY_GUIDE} />
    case 'wifi':
      return <MaintenanceRoute guide={WIFI_GUIDE} />
    case 'chiller':
      return <MaintenanceRoute guide={CHILLER_GUIDE} />
    case 'pakej':
      return <PlansPage />
    case 'bayar':
      return <PaymentPage />
    case 'admin':
      return <AdminPage />
    case 'about':
      return <AboutPage />
    default:
      return <HomePage />
  }
}

const rootElement = document.getElementById('root')
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <AuthProvider>
        <Root />
      </AuthProvider>
    </StrictMode>,
  )
}
