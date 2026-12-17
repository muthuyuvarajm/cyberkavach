import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { Camera, CameraOff, QrCode, ShieldCheck, Upload, WifiOff } from 'lucide-react';
import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_QR_PAYLOADS, type UiCopy } from '../data/translations';
import { localizeQrSampleText, type ExtendedUiBundle } from '../data/uiBundle';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';
import qrDeskVerifyImg from '../assets/images/cyberkavach_qr_desk_verify_1797442314984.jpg';

interface QrScannerViewProps {
  language: SupportedLanguage;
  copy: UiCopy;
  bundle: ExtendedUiBundle;
  localOnlyMode: boolean;
  prefillPayload?: string | null;
  onClearPrefill?: () => void;
  onScanCompleted: (report: AnalysisReport, rawInput: string) => void;
  onSummaryCopied?: () => void;
  onQuickReportScam: (input: {
    title: string;
    category: 'QR / UPI Fraud';
    indicator: string;
    description: string;
    riskLevel: AnalysisReport['riskLevel'];
  }) => void;
}

export const QrScannerView: React.FC<QrScannerViewProps> = ({
  language,
  copy,
  bundle,
  localOnlyMode,
  prefillPayload,
  onClearPrefill,
  onScanCompleted,
  onSummaryCopied,
  onQuickReportScam,
}) => {
  const [decodedPayload, setDecodedPayload] = useState(prefillPayload ?? '');
  const [manualPayload, setManualPayload] = useState(prefillPayload ?? '');
  const [qrPreviewDataUrl, setQrPreviewDataUrl] = useState<string | null>(null);
  const [decodeStatus, setDecodeStatus] = useState<string | null>(null);
  const [decodeError, setDecodeError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [guideImgFailed, setGuideImgFailed] = useState(false);
  const [scanRunId, setScanRunId] = useState(0);
  const [reportedRunId, setReportedRunId] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const cameraSessionRef = useRef(0);
  const handledPrefillRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  const stopCamera = () => {
    cameraSessionRef.current += 1;
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (!prefillPayload) {
      handledPrefillRef.current = null;
      return;
    }
    if (handledPrefillRef.current !== prefillPayload) {
      handledPrefillRef.current = prefillPayload;
      setManualPayload(prefillPayload);
      setDecodedPayload(prefillPayload);
      setDecodeError(null);
      setDecodeStatus(bundle.qrLoadedFromSmartCheck);
      onClearPrefill?.();
      void inspectDecodedPayload(prefillPayload);
    }
  }, [prefillPayload, onClearPrefill]);

  const inspectDecodedPayload = async (payload: string) => {
    const trimmed = payload.trim();
    if (trimmed.length < 3) {
      setDecodeError(bundle.validQrError);
      return;
    }
    const reqId = ++requestIdRef.current;
    setScanRunId(reqId);
    setDecodeError(null);
    setDecodedPayload(trimmed);
    setManualPayload(trimmed);
    // Optimistic 0ms UPI & URL payload safety verdict before AI explanation returns
    const optimisticReport = buildInstantOptimisticReport({
      scanType: 'qr',
      content: trimmed,
      language,
      redactPii: false,
    });
    setReport(optimisticReport);
    setIsAnalyzing(true);
    try {
      const result = await analyzeDigitalContent({
        scanType: 'qr',
        content: trimmed,
        language,
        redactPii: false,
        localOnly: localOnlyMode,
      });
      if (reqId !== requestIdRef.current) return;
      onScanCompleted(result, trimmed);
      if (mountedRef.current) {
        setReport(result);
      }
    } catch (err: unknown) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setDecodeError(
        err instanceof Error
          ? err.message
          : 'Unable to inspect this QR payload right now. Please try again.'
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const decodeImageDataUrl = (dataUrl: string, sourceLabel: string) => {
    setDecodeError(null);
    setQrPreviewDataUrl(dataUrl);

    const img = new Image();
    img.onload = () => {
      if (!mountedRef.current) return;
      if (!img.width || !img.height) {
        setDecodeError('The selected image has invalid dimensions and could not be decoded.');
        return;
      }
      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setDecodeError('Unable to initialize image decoder.');
        return;
      }
      try {
        // Fill white background so transparent-background QR PNGs decode reliably
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qrResult = jsQR(imageData.data, imageData.width, imageData.height);
        if (!qrResult || !qrResult.data) {
          setDecodeError(bundle.qrNoCodeFoundError);
          setDecodeStatus(null);
          return;
        }
        setDecodeStatus(`${bundle.qrDecodedSafeStatus} (${sourceLabel})`);
        void inspectDecodedPayload(qrResult.data);
      } catch {
        setDecodeError('Could not decode pixels from that image. Please try a standard PNG or JPG screenshot.');
        setDecodeStatus(null);
      }
    };
    img.onerror = () => {
      if (!mountedRef.current) return;
      setDecodeError('Could not load the selected image file.');
    };
    img.src = dataUrl;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so uploading the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setDecodeError('Please upload an image file (PNG, JPG, WebP, or screenshot of a QR code).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setDecodeError('Image file is too large (maximum 10 MB). Please choose a smaller screenshot.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (!mountedRef.current) return;
      if (typeof reader.result === 'string') {
        decodeImageDataUrl(reader.result, file.name);
      }
    };
    reader.onerror = () => {
      if (!mountedRef.current) return;
      setDecodeError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleQr = async (sample: (typeof SAMPLE_QR_PAYLOADS)[number]) => {
    stopCamera();
    setDecodeError(null);
    try {
      const dataUrl = await QRCode.toDataURL(sample.payload, {
        width: 280,
        margin: 2,
        color: { dark: '#111815', light: '#ffffff' },
      });
      if (!mountedRef.current) return;
      const localized = localizeQrSampleText(sample.id, sample.label, sample.caption, bundle);
      decodeImageDataUrl(dataUrl, localized.label);
    } catch {
      if (!mountedRef.current) return;
      setDecodeError('Could not render sample QR code.');
    }
  };

  const startCamera = async () => {
    setDecodeError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setDecodeError(bundle.qrCameraUnavailableError);
      return;
    }
    const sessionId = ++cameraSessionRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (!mountedRef.current || sessionId !== cameraSessionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (!mountedRef.current || sessionId !== cameraSessionRef.current) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {
            // Ignore autoplay/abort errors if camera stops before playback settles
          });
        }
      }, 60);

      const scanCanvas = document.createElement('canvas');
      scanTimerRef.current = window.setInterval(() => {
        const video = videoRef.current;
        if (
          !video ||
          video.readyState !== video.HAVE_ENOUGH_DATA ||
          video.videoWidth === 0 ||
          video.videoHeight === 0
        ) {
          return;
        }
        scanCanvas.width = video.videoWidth;
        scanCanvas.height = video.videoHeight;
        const ctx = scanCanvas.getContext('2d');
        if (!ctx) return;
        try {
          ctx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);
          const frame = ctx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
          const found = jsQR(frame.data, frame.width, frame.height);
          if (found?.data) {
            setQrPreviewDataUrl(scanCanvas.toDataURL('image/png'));
            setDecodeStatus(bundle.qrDecodedCameraStatus);
            stopCamera();
            void inspectDecodedPayload(found.data);
          }
        } catch {
          // Ignore transient camera frame decode errors
        }
      }, 350);
    } catch {
      if (mountedRef.current) {
        setDecodeError(bundle.qrCameraDeniedError);
      }
      stopCamera();
    }
  };

  const isCurrentQrReported = Boolean(report && scanRunId > 0 && reportedRunId === scanRunId);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-[#eef4fb] tracking-tight">
          {copy.navQr}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#b2c4da]">
          {bundle.qrSubtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: QR Input, Upload, Camera & Sample Generator */}
        <section className="lg:col-span-8 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl p-6 space-y-6 shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
          {localOnlyMode && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#0F294A] dark:text-[#38BDF8]">
              <WifiOff className="w-3.5 h-3.5 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
              <span>{bundle.qrLocalNotice}</span>
            </div>
          )}

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              aria-label={bundle.qrUploadBtn}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white dark:text-[#071526] bg-[#0F294A] dark:bg-[#38BDF8] hover:bg-[#091c34] dark:hover:bg-[#7DD3FC] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              {bundle.qrUploadBtn}
            </button>
            <button
              type="button"
              onClick={() => (cameraActive ? stopCamera() : void startCamera())}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F294A] dark:text-[#eef4fb] bg-white dark:bg-[#162236] border border-slate-300 dark:border-[#2d405e] hover:bg-slate-50 dark:hover:bg-[#1d2d47] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {cameraActive ? (
                <>
                  <CameraOff className="w-4 h-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                  {bundle.qrCameraStopBtn}
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                  {bundle.qrCameraStartBtn}
                </>
              )}
            </button>
          </div>

          {/* Live Camera Viewport */}
          {cameraActive && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#24344d] bg-[#09111e] relative max-w-md">
              <video ref={videoRef} playsInline muted className="w-full h-64 object-cover" />
              <div className="p-2.5 bg-[#09111e] text-xs text-[#c7d6e8] text-center">
                {bundle.qrCameraHint}
              </div>
            </div>
          )}

          {/* Realistic Scannable Sample QR Codes */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-[#1e2c42]">
            <span className="text-xs font-medium text-slate-500 dark:text-[#96abc6] block">
              {bundle.qrSamplePrompt}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SAMPLE_QR_PAYLOADS.map((sample) => {
                const localized = localizeQrSampleText(
                  sample.id,
                  sample.label,
                  sample.caption,
                  bundle
                );
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void handleLoadSampleQr(sample)}
                    className="text-start p-3.5 bg-[#f8fafc] dark:bg-[#0b1320] hover:bg-slate-100 dark:hover:bg-[#1a2942] border border-slate-200 dark:border-[#24344d] hover:border-[#0F294A] dark:hover:border-[#38BDF8] rounded-xl transition-colors space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                      {localized.label}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#b2c4da] leading-snug">
                      {localized.caption}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Decoded Bitmap + Raw Destination Preview */}
          {(qrPreviewDataUrl || decodedPayload) && (
            <div
              data-testid="qr-decoded-preview"
              className="flex flex-col sm:flex-row items-start gap-4 p-4 bg-[#f8fafc] dark:bg-[#0b1320] border border-slate-200 dark:border-[#24344d] rounded-xl"
            >
              {qrPreviewDataUrl && (
                <img
                  src={qrPreviewDataUrl}
                  alt="Scanned QR code bitmap preview"
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 object-contain bg-white border border-slate-200 dark:border-[#24344d] rounded-lg p-1.5 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="text-xs font-semibold text-[#0F294A] dark:text-[#eef4fb]">
                  {bundle.qrDecodedTitle}
                </div>
                {decodeStatus && (
                  <p className="text-xs text-orange-600 dark:text-orange-400">{decodeStatus}</p>
                )}
                <div className="p-2.5 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-lg font-mono text-xs text-[#0F294A] dark:text-[#eef4fb] break-all">
                  {decodedPayload}
                </div>
              </div>
            </div>
          )}

          {/* Manual QR Payload Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void inspectDecodedPayload(manualPayload);
            }}
            className="pt-2 border-t border-slate-100 dark:border-[#1e2c42] space-y-2"
          >
            <label
              htmlFor="manual-qr-payload"
              className="text-xs font-medium text-slate-700 dark:text-[#c7d6e8] block"
            >
              {bundle.qrManualLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="manual-qr-payload"
                type="text"
                value={manualPayload}
                onChange={(e) => setManualPayload(e.target.value)}
                placeholder="upi://pay?pa=merchant@bank&pn=Shop&am=500"
                className="flex-1 rounded-xl border border-slate-300 dark:border-[#2d405e] bg-white dark:bg-[#0b1320] px-3.5 py-2 text-xs font-mono text-[#0F294A] dark:text-[#eef4fb] placeholder:text-slate-400 dark:placeholder:text-[#7f94b0] focus:border-[#0F294A] dark:focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15 dark:focus:ring-[#38BDF8]/20"
              />
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F294A] dark:text-[#eef4fb] bg-[#f8fafc] dark:bg-[#162236] hover:bg-slate-100 dark:hover:bg-[#1d2d47] border border-slate-300 dark:border-[#2d405e] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <QrCode className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                {bundle.qrInspectBtn}
              </button>
            </div>
          </form>

          {decodeError && (
            <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
              {decodeError}
            </p>
          )}
        </section>

        {/* Right: Golden Rule of QR Safety Editorial Card */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#111b2b] border border-slate-200 dark:border-[#24344d] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,74,0.04)]">
          <div className="aspect-[4/3] bg-slate-100 dark:bg-[#0b1320]">
            {!guideImgFailed ? (
              <img
                src={qrDeskVerifyImg}
                alt="Smartphone inspecting a QR payment card safely on a desk"
                referrerPolicy="no-referrer"
                onError={() => setGuideImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500 dark:text-[#7f94b0]">
                <QrCode className="w-12 h-12" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{bundle.qrGoldenRuleTag}</span>
            </div>
            <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-[#eef4fb]">
              {bundle.qrGoldenRuleTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#b2c4da] leading-relaxed">
              {bundle.qrGoldenRuleDesc}
            </p>
          </div>
        </aside>
      </div>

      {report && (
        <RiskReportPanel
          report={report}
          copy={copy}
          uiLanguage={language}
          bundle={bundle}
          localOnlyMode={localOnlyMode}
          isEnhancingWithAi={isAnalyzing && !localOnlyMode}
          onSummaryCopied={onSummaryCopied}
          onRetryAi={() => void inspectDecodedPayload(decodedPayload)}
          isReported={isCurrentQrReported}
          onQuickReport={() => {
            setReportedRunId(scanRunId);
            onQuickReportScam({
              title: `${report.scamType}: ${report.qrHeuristic?.upiDetails?.payeeVpa || 'Fraudulent QR'}`.slice(0, 115),
              category: 'QR / UPI Fraud',
              indicator: decodedPayload.slice(0, 260),
              description: report.summary.slice(0, 550),
              riskLevel: report.riskLevel,
            });
          }}
        />
      )}
    </div>
  );
};
