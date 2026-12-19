import { ArrowLeft, ExternalLink, UtensilsCrossed } from 'lucide-react'

/**
 * Stand Pinggan & Frame (bos, 19 Disember 2026) ialah aplikasi statik yang dihidangkan
 * dari `docs/pinggan/`: stand meja dua keping bersilang untuk pinggan hiasan, frame
 * gambar atau plak, dipotong laser. Kodnya dalam `docs/tray/src/` (halaman, galeri) dan
 * guna 3D serta fail potong Stand Nama (`docs/stand/src/`). Dimuatkan dalam iframe
 * supaya jenama dan navigasi SifuLaser kekal.
 */
export const PingganPage = () => (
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
            <UtensilsCrossed className="h-5 w-5 text-[#0d7c8f]" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base leading-tight font-bold text-ink sm:text-xl">
              Stand Pinggan &amp; Frame
            </h1>
            <p className="truncate text-xs text-muted sm:text-sm">
              Stand meja untuk pinggan, frame dan plak, dua keping bersilang
            </p>
          </div>
        </div>
        <a
          href="/pinggan/"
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
      src="/pinggan/"
      title="Stand Pinggan &amp; Frame — fail potong laser stand pinggan, frame dan plak"
      className="min-h-0 w-full flex-1 border-0"
    />
  </div>
)
