import { ArrowLeft, ExternalLink, Keyboard } from 'lucide-react'

/**
 * Fidget Clicker (bos, 11 Disember 2026) ialah aplikasi statik yang dihidangkan
 * dari `docs/clicker/`: taip nama, dapat base (satu slot suis setiap huruf) dan
 * keycap berhuruf, satu plate Bambu Lab A1, 3MF (filament 1, 2, 3) atau STL. Reka bentuk
 * SifuLaser sendiri yang muat suis papan kekunci MX biasa. Dimuatkan dalam
 * iframe supaya jenama dan navigasi SifuLaser kekal.
 *
 * Alat ini ADA butang export (id="exportBtn"), jadi gate log masuk
 * /shared/export-gate.js menyentuhnya seperti alat 3D lain.
 */
export const ClickerPage = () => (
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
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fdecf1] sm:inline-flex"
            aria-hidden="true"
          >
            <Keyboard className="h-5 w-5 text-[#c2365f]" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base leading-tight font-bold text-ink sm:text-xl">
              Fidget Clicker
            </h1>
            <p className="truncate text-xs text-muted sm:text-sm">
              Taip nama, dapat base dan keycap untuk 3D print
            </p>
          </div>
        </div>
        <a
          href="/clicker/"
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
      src="/clicker/"
      title="Fidget Clicker — base dan keycap nama untuk 3D printer"
      className="min-h-0 w-full flex-1 border-0"
    />
  </div>
)
