import { ArrowLeft, ExternalLink, Package } from 'lucide-react'

/**
 * Box Maker 3D Print (bos, 6 Disember 2026) ialah aplikasi statik yang dihidangkan
 * dari `docs/box3d/`, dibina atas kod cetak 3D Tray Organizer (`docs/tray/`): kotak
 * bertutup dengan dinding satu garisan, STL kotak dan penutup, muat Bambu Lab A1.
 * Dimuatkan dalam iframe supaya jenama dan navigasi SifuLaser kekal.
 */
export const Box3dPage = () => (
  <div className="flex h-[100svh] flex-col bg-canvas">
    <header className="shrink-0 bg-surface">
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-3 px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <a
            href="#/"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Kembali ke halaman utama SifuLaser"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </a>
          <span
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf6f8] sm:inline-flex"
            aria-hidden="true"
          >
            <Package className="h-5 w-5 text-[#0d7c8f]" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base leading-tight font-bold text-ink sm:text-xl">
              Box Maker 3D Print
            </h1>
            <p className="truncate text-xs text-muted sm:text-sm">
              Kotak bertutup dan almari laci untuk 3D print, dinding satu garisan
            </p>
          </div>
        </div>
        <a
          href="/box3d/"
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink sm:px-3"
        >
          <ExternalLink className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Skrin penuh</span>
        </a>
      </div>
    </header>
    <iframe
      src="/box3d/"
      title="Box Maker 3D Print — STL kotak dan penutup untuk 3D printer"
      className="min-h-0 w-full flex-1 border-0"
    />
  </div>
)
