import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, QrCode, ShieldCheck, Upload, WifiOff } from 'lucide-react';
import type { AnalysisReport, SupportedLanguage } from '../types/cyberkavach';
import { SAMPLE_QR_PAYLOADS, type UiCopy } from '../data/translations';
import {
  getUiText,
  localizeQrSampleText,
  localizeServiceMessage,
  type ExtendedUiBundle,
} from '../data/uiBundle';
import { buildInstantOptimisticReport } from '../utils/optimisticHelpers';
import { analyzeDigitalContent } from '../services/cyberkavachService';
import { RiskReportPanel } from './RiskReportPanel';
import qrDeskVerifyImg from '../assets/images/cyberkavach_qr_desk_verify_1797442314984.webp';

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
  const [decodeStatus, setDecodeStatus] = useState<
    | { kind: 'prefill' }
    | { kind: 'camera' }
    | { kind: 'sample'; sampleId: string }
    | { kind: 'file'; fileName: string }
    | null
  >(null);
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
  const cameraPlayTimerRef = useRef<number | null>(null);
  const isDecodingFrameRef = useRef(false);
  const cameraSessionRef = useRef(0);
  const handledPrefillRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const decodeSessionRef = useRef(0);
  const mountedRef = useRef(true);

  const preloadJsQr = () => {
    void import('jsqr');
  };

  const stopCamera = () => {
    cameraSessionRef.current += 1;
    isDecodingFrameRef.current = false;
    if (cameraPlayTimerRef.current !== null) {
      window.clearTimeout(cameraPlayTimerRef.current);
      cameraPlayTimerRef.current = null;
    }
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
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
      setDecodeStatus({ kind: 'prefill' });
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
          ? localizeServiceMessage(err.message, bundle)
          : getUiText(bundle, 'qrInspectFailedError')
      );
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const decodeImageDataUrl = (
    dataUrl: string,
    source: { kind: 'sample'; sampleId: string } | { kind: 'file'; fileName: string },
    sessionId?: number
  ) => {
    const activeSession = sessionId ?? ++decodeSessionRef.current;
    setDecodeError(null);
    setQrPreviewDataUrl(dataUrl);

    const img = new Image();
    img.onload = async () => {
      if (!mountedRef.current || activeSession !== decodeSessionRef.current) return;
      if (!img.width || !img.height) {
        setDecodeError(getUiText(bundle, 'qrInvalidDimensionsError'));
        return;
      }
      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        setDecodeError(getUiText(bundle, 'qrDecoderInitError'));
        return;
      }
      try {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { default: jsQR } = await import('jsqr');
        if (!mountedRef.current || activeSession !== decodeSessionRef.current) return;
        const qrResult =
          jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          }) ??
          jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          });
        if (!qrResult || !qrResult.data) {
          setDecodeError(bundle.qrNoCodeFoundError);
          setDecodeStatus(null);
          return;
        }
        setDecodeStatus(source);
        void inspectDecodedPayload(qrResult.data);
      } catch {
        if (!mountedRef.current || activeSession !== decodeSessionRef.current) return;
        setDecodeError(getUiText(bundle, 'qrPixelDecodeError'));
        setDecodeStatus(null);
      }
    };
    img.onerror = () => {
      if (!mountedRef.current || activeSession !== decodeSessionRef.current) return;
      setDecodeError(getUiText(bundle, 'qrImageLoadError'));
    };
    img.src = dataUrl;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setDecodeError(getUiText(bundle, 'qrNotImageFileError'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setDecodeError(getUiText(bundle, 'qrFileTooLargeError'));
      return;
    }
    const sessionId = ++decodeSessionRef.current;
    const reader = new FileReader();
    reader.onload = () => {
      if (!mountedRef.current || sessionId !== decodeSessionRef.current) return;
      if (typeof reader.result === 'string') {
        decodeImageDataUrl(reader.result, { kind: 'file', fileName: file.name }, sessionId);
      }
    };
    reader.onerror = () => {
      if (!mountedRef.current || sessionId !== decodeSessionRef.current) return;
      setDecodeError(getUiText(bundle, 'qrFileReadError'));
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleQr = async (sample: (typeof SAMPLE_QR_PAYLOADS)[number]) => {
    stopCamera();
    const sessionId = ++decodeSessionRef.current;
    setDecodeError(null);
    try {
      const { default: QRCode } = await import('qrcode');
      const dataUrl = await QRCode.toDataURL(sample.payload, {
        width: 280,
        margin: 2,
        color: { dark: '#0F172A', light: '#ffffff' },
      });
      if (!mountedRef.current || sessionId !== decodeSessionRef.current) return;
      decodeImageDataUrl(dataUrl, { kind: 'sample', sampleId: sample.id }, sessionId);
    } catch {
      if (!mountedRef.current || sessionId !== decodeSessionRef.current) return;
      setDecodeError(getUiText(bundle, 'qrSampleRenderError'));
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
      const [{ default: jsQR }, stream] = await Promise.all([
        import('jsqr'),
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        }),
      ]);
      if (!mountedRef.current || sessionId !== cameraSessionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setCameraActive(true);
      cameraPlayTimerRef.current = window.setTimeout(() => {
        cameraPlayTimerRef.current = null;
        if (!mountedRef.current || sessionId !== cameraSessionRef.current) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {
            // Ignore autoplay/abort errors if camera stops before playback settles
          });
        }
      }, 60);

      const scanCanvas = document.createElement('canvas');
      const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
      const MAX_CAMERA_DIM = 640;

      const scheduleNextFrame = () => {
        if (!mountedRef.current || sessionId !== cameraSessionRef.current) return;
        scanTimerRef.current = window.setTimeout(() => {
          if (!mountedRef.current || sessionId !== cameraSessionRef.current) return;
          if (isDecodingFrameRef.current) {
            scheduleNextFrame();
            return;
          }
          const video = videoRef.current;
          if (
            !video ||
            !scanCtx ||
            video.readyState !== video.HAVE_ENOUGH_DATA ||
            video.videoWidth === 0 ||
            video.videoHeight === 0
          ) {
            scheduleNextFrame();
            return;
          }
          isDecodingFrameRef.current = true;
          try {
            const scale = Math.min(1, MAX_CAMERA_DIM / Math.max(video.videoWidth, video.videoHeight));
            const targetW = Math.max(1, Math.round(video.videoWidth * scale));
            const targetH = Math.max(1, Math.round(video.videoHeight * scale));
            if (scanCanvas.width !== targetW) scanCanvas.width = targetW;
            if (scanCanvas.height !== targetH) scanCanvas.height = targetH;
            scanCtx.drawImage(video, 0, 0, targetW, targetH);
            const frame = scanCtx.getImageData(0, 0, targetW, targetH);
            const found = jsQR(frame.data, frame.width, frame.height, {
              inversionAttempts: 'dontInvert',
            });
            if (found?.data) {
              setQrPreviewDataUrl(scanCanvas.toDataURL('image/png'));
              setDecodeStatus({ kind: 'camera' });
              stopCamera();
              void inspectDecodedPayload(found.data);
              return;
            }
          } catch {
            // Ignore transient camera frame decode errors
          } finally {
            isDecodingFrameRef.current = false;
          }
          scheduleNextFrame();
        }, 220);
      };

      scheduleNextFrame();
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
        <h1 className="font-display text-3xl sm:text-[2.125rem] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-[-0.02em] leading-[1.15]">
          {copy.navQr}
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-600 dark:text-[#94A3B8]">
          {bundle.qrSubtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: QR Input, Upload, Camera & Sample Generator */}
        <section className="lg:col-span-8 bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl p-6 space-y-6">
          {localOnlyMode && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              <WifiOff className="w-3.5 h-3.5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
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
              onMouseEnter={preloadJsQr}
              onFocus={preloadJsQr}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-white dark:text-[#042F2E] bg-[#0F766E] dark:bg-[#2DD4BF] hover:bg-[#115E59] dark:hover:bg-[#5EEAD4] rounded-xl transition-colors text-center"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{bundle.qrUploadBtn}</span>
            </button>
            <button
              type="button"
              onMouseEnter={preloadJsQr}
              onFocus={preloadJsQr}
              onClick={() => (cameraActive ? stopCamera() : void startCamera())}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-300 dark:border-[#2D3F59] hover:bg-slate-100 dark:hover:bg-[#162235] rounded-xl transition-colors text-center"
            >
              {cameraActive ? (
                <>
                  <CameraOff className="w-4 h-4 text-[#DC2626] dark:text-[#EF4444]" aria-hidden="true" />
                  {bundle.qrCameraStopBtn}
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  {bundle.qrCameraStartBtn}
                </>
              )}
            </button>
          </div>

          {/* Live Camera Viewport */}
          {cameraActive && (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#2D3F59] bg-[#070B12] relative max-w-md">
              <video ref={videoRef} playsInline muted className="w-full h-64 object-cover" />
              <div className="p-2.5 bg-[#070B12] text-xs text-[#CBD5E1] text-center">
                {bundle.qrCameraHint}
              </div>
            </div>
          )}

          {/* Realistic Scannable Sample QR Codes */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-[#1E293B]">
            <span className="text-xs font-medium text-slate-500 dark:text-[#94A3B8] block">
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
                    className="text-start p-3.5 bg-[#F8FAFC] dark:bg-[#0B111C] hover:bg-slate-100 dark:hover:bg-[#162235] border border-slate-200 dark:border-[#2D3F59] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] rounded-xl transition-colors space-y-1"
                  >
                    <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {localized.label}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-[#94A3B8] leading-snug">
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
              className="flex flex-col sm:flex-row items-start gap-4 p-4 bg-[#F8FAFC] dark:bg-[#0B111C] border border-slate-200 dark:border-[#1E293B] rounded-xl"
            >
              {qrPreviewDataUrl && (
                <img
                  src={qrPreviewDataUrl}
                  alt={getUiText(bundle, 'qrPreviewAlt')}
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 object-contain bg-white border border-slate-200 dark:border-[#2D3F59] rounded-lg p-1.5 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {bundle.qrDecodedTitle}
                </div>
                {decodeStatus && (
                  <p role="status" aria-live="polite" className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">
                    {decodeStatus.kind === 'prefill'
                      ? bundle.qrLoadedFromSmartCheck
                      : decodeStatus.kind === 'camera'
                        ? bundle.qrDecodedCameraStatus
                        : decodeStatus.kind === 'sample'
                          ? (() => {
                              const sample = SAMPLE_QR_PAYLOADS.find((s) => s.id === decodeStatus.sampleId);
                              const sampleLabel = sample
                                ? localizeQrSampleText(sample.id, sample.label, sample.caption, bundle).label
                                : decodeStatus.sampleId;
                              return `${bundle.qrDecodedSafeStatus} (${sampleLabel})`;
                            })()
                          : `${bundle.qrDecodedSafeStatus} (${decodeStatus.fileName})`}
                  </p>
                )}
                <div className="p-2.5 bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-lg font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] break-all">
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
            className="pt-2 border-t border-slate-200 dark:border-[#1E293B] space-y-2"
          >
            <label
              htmlFor="manual-qr-payload"
              className="text-xs font-medium text-slate-700 dark:text-[#CBD5E1] block"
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
                className="flex-1 rounded-xl border border-slate-300 dark:border-[#2D3F59] bg-[#F8FAFC] dark:bg-[#0B111C] px-3.5 py-2.5 min-h-[44px] text-base sm:text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8]/70 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:focus:ring-[#2DD4BF]/20"
              />
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#0B111C] hover:bg-slate-100 dark:hover:bg-[#162235] border border-slate-300 dark:border-[#2D3F59] rounded-xl transition-colors text-center shrink-0"
              >
                <QrCode className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
                <span>{bundle.qrInspectBtn}</span>
              </button>
            </div>
          </form>

          {decodeError && (
            <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#EF4444]">
              {decodeError}
            </p>
          )}
        </section>

        {/* Right: Golden Rule of QR Safety Editorial Card */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#101827] border border-slate-200 dark:border-[#1E293B] rounded-2xl overflow-hidden">
          <div className="aspect-[4/3] bg-slate-100 dark:bg-[#0B111C]">
            {!guideImgFailed ? (
              <img
                src={qrDeskVerifyImg}
                alt={getUiText(bundle, 'qrDeskGuideAlt')}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setGuideImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500 dark:text-[#94A3B8]">
                <QrCode className="w-12 h-12" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{bundle.qrGoldenRuleTag}</span>
            </div>
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              {bundle.qrGoldenRuleTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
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
              title: `${report.scamType}: ${report.qrHeuristic?.upiDetails?.payeeVpa || getUiText(bundle, 'qrDefaultTitle')}`.slice(0, 115),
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
