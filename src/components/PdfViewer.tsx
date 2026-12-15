import { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Plus, Download, LoaderCircle, TriangleAlert } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

interface Props {
  src: string;
  /** Gốc site để tìm tài nguyên pdf.js (cmaps, font) */
  assetBase: string;
}

const ZOOMS = [0.75, 1, 1.25, 1.5, 1.75, 2];

export default function PdfViewer({ src, assetBase }: Props) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState(false);
  const [ratio, setRatio] = useState(1.414);
  const [zoomIdx, setZoomIdx] = useState(1);
  const [current, setCurrent] = useState(1);
  const [width, setWidth] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Tải tài liệu
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = worker;
        const task = pdfjs.getDocument({
          url: src,
          cMapUrl: `${assetBase}pdfjs/cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `${assetBase}pdfjs/standard_fonts/`,
          wasmUrl: `${assetBase}pdfjs/wasm/`,
        });
        loaded = await task.promise;
        if (cancelled) return void loaded.destroy();
        const first = await loaded.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        setRatio(vp.height / vp.width);
        setDoc(loaded);
      } catch (e) {
        console.warn('PDF lỗi', e);
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
      void loaded?.destroy();
    };
  }, [src, assetBase]);

  // Theo dõi bề rộng khung
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoom = ZOOMS[zoomIdx];
  const pageWidth = Math.max(240, Math.floor(Math.min(width, 900) * zoom));

  const onVisible = useCallback((n: number) => setCurrent(n), []);

  if (error) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center">
        <TriangleAlert className="size-8 text-rose" />
        <p className="text-lg font-semibold">Không mở được đề trên trình duyệt này.</p>
        <a href={src} className="press btn-primary inline-flex h-12 items-center gap-2 rounded-2xl px-5 font-semibold" download>
          <Download className="size-4" /> Tải file PDF về
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-[max(4rem,calc(env(safe-area-inset-top)+3.6rem))] z-20 mb-4 flex justify-center md:top-4">
        <div className="glass flex items-center gap-1 rounded-full p-1 text-[0.85rem] shadow-[0_12px_30px_-16px_rgb(0_0_0/0.8)]">
          <span className="tabular px-3 text-[var(--muted)]" aria-live="polite">
            {doc ? `Trang ${current}/${doc.numPages}` : 'Đang tải đề…'}
          </span>
          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />
          <button type="button" className="press grid size-10 place-items-center rounded-full hover:bg-[var(--surface-strong)] disabled:opacity-35" onClick={() => setZoomIdx((i) => Math.max(0, i - 1))} disabled={zoomIdx === 0} aria-label="Thu nhỏ">
            <Minus className="size-4" />
          </button>
          <span className="tabular w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button type="button" className="press grid size-10 place-items-center rounded-full hover:bg-[var(--surface-strong)] disabled:opacity-35" onClick={() => setZoomIdx((i) => Math.min(ZOOMS.length - 1, i + 1))} disabled={zoomIdx === ZOOMS.length - 1} aria-label="Phóng to">
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div ref={wrapRef} className="w-full">
        <div className="overflow-x-auto pb-2">
          <div className="mx-auto flex flex-col items-center gap-4" style={{ width: pageWidth }}>
            {!doc && (
              <div className="grid w-full place-items-center rounded-2xl bg-[var(--surface)]" style={{ height: pageWidth * ratio }}>
                <LoaderCircle className="size-7 animate-spin text-[var(--muted)]" />
              </div>
            )}
            {doc &&
              Array.from({ length: doc.numPages }, (_, i) => (
                <PdfPage key={i} doc={doc} n={i + 1} width={pageWidth} ratio={ratio} onVisible={onVisible} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface PageProps {
  doc: PDFDocumentProxy;
  n: number;
  width: number;
  ratio: number;
  onVisible: (n: number) => void;
}

function PdfPage({ doc, n, width, ratio, onVisible }: PageProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [pageRatio, setPageRatio] = useState(ratio);
  const [drawn, setDrawn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Chỉ vẽ khi gần khung nhìn
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '900px 0px' });
    io.observe(el);
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(n), { threshold: 0.5 });
    seen.observe(el);
    return () => {
      io.disconnect();
      seen.disconnect();
    };
  }, [n, onVisible]);

  useEffect(() => {
    if (!near) {
      // Rời xa khung nhìn: giải phóng bộ nhớ canvas (PDF dài trên điện thoại dễ hết RAM)
      const canvas = canvasRef.current;
      if (canvas && canvas.width > 0) {
        canvas.width = 0;
        canvas.height = 0;
      }
      setDrawn(false);
      return;
    }
    setFailed(false);
    let task: RenderTask | null = null;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const page = await doc.getPage(n);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        setPageRatio(base.height / base.width);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vp = page.getViewport({ scale: (width / base.width) * dpr });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        task = page.render({ canvas, viewport: vp });
        await task.promise;
        if (!cancelled) setDrawn(true);
      } catch (e) {
        // Huỷ vẽ (đổi zoom, cuộn đi) là bình thường; lỗi thật thì cho thử lại
        if ((e as Error)?.name === 'RenderingCancelledException' || cancelled) return;
        console.warn(`Không vẽ được trang ${n}`, e);
        setFailed(true);
      }
    }, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      task?.cancel();
    };
  }, [near, doc, n, width, attempt]);

  return (
    <div
      ref={boxRef}
      className="relative w-full overflow-hidden rounded-xl bg-white shadow-[0_20px_50px_-24px_rgb(0_0_0/0.7),0_0_0_1px_var(--line)]"
      style={{ height: Math.round(width * pageRatio) }}
      aria-label={`Trang ${n}`}
      role="img"
    >
      <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full transition-opacity duration-300 ${drawn ? 'opacity-100' : 'opacity-0'}`} />
      {!drawn && !failed && <span className="absolute inset-0 grid place-items-center text-sm text-neutral-400">Trang {n}</span>}
      {failed && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm text-neutral-500">
          Không vẽ được trang {n}
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="press h-10 rounded-full bg-neutral-900 px-4 font-medium text-white">
            Thử lại
          </button>
        </span>
      )}
    </div>
  );
}
