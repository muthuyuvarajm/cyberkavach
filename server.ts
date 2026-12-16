import 'dotenv/config';
import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  analyzeMessageHeuristics,
  analyzeQrPayload,
  analyzeUrlHeuristics,
  classifyRiskLevel,
  mergeAiAndHeuristicScores,
  type ScanType,
} from './src/utils/threatEngine.ts';
import { redactSensitiveInfo } from './src/utils/privacy.ts';
import {
  getLanguagePromptName,
  getTranslationLanguageOption,
  isSupportedTranslationLanguage,
  validateTranslationText,
} from './src/utils/translationHelpers.ts';
import { classifyGeminiError, extractJsonFromModelText } from './src/utils/geminiHelpers.ts';
import {
  buildPortableOfflineDemoHtml,
  OFFLINE_DEMO_FILENAME,
} from './src/utils/offlineDemo.ts';

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function runSingleInteraction(params: {
  ai: GoogleGenAI;
  model: string;
  systemInstruction: string;
  prompt: string;
  schema: Record<string, unknown>;
  timeoutMs: number;
}): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const interaction = await params.ai.interactions.create(
      {
        model: params.model,
        system_instruction: params.systemInstruction,
        input: params.prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
      },
      {
        signal: controller.signal,
        maxRetries: 0,
      }
    );

    const rawText = interaction.output_text?.trim() ?? '';
    if (!rawText) {
      throw new Error('Empty response returned by AI model');
    }

    const extracted = extractJsonFromModelText(rawText);
    const parsed = JSON.parse(extracted) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid JSON returned by AI model');
    }
    return parsed as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

async function runGeminiJsonInteraction(params: {
  systemInstruction: string;
  prompt: string;
  schema: Record<string, unknown>;
}): Promise<Record<string, unknown>> {
  const ai = getGeminiClient();

  try {
    return await runSingleInteraction({
      ai,
      model: PRIMARY_MODEL,
      systemInstruction: params.systemInstruction,
      prompt: params.prompt,
      schema: params.schema,
      timeoutMs: 9000,
    });
  } catch (primaryErr) {
    const classified = classifyGeminiError(primaryErr);
    if (!classified.shouldFailover) {
      throw primaryErr;
    }

    return await runSingleInteraction({
      ai,
      model: FALLBACK_MODEL,
      systemInstruction: params.systemInstruction,
      prompt: params.prompt,
      schema: params.schema,
      timeoutMs: 5000,
    });
  }
}

function mapGeminiHttpError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  if (rawMessage === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      message: 'AI explanation service is not configured yet (missing GEMINI_API_KEY). Local rule-based protection remains active.',
    };
  }
  const classified = classifyGeminiError(error);
  if (classified.isQuotaExhausted || classified.isRateLimited) {
    return {
      status: 429,
      message: 'AI analysis is temporarily rate-limited due to high demand. Showing rule-based structural protection.',
    };
  }
  if (classified.isTransient) {
    return {
      status: 503,
      message: 'AI explanation service timed out or is temporarily unavailable. Local rule-based protection remains active.',
    };
  }
  return {
    status: 502,
    message: 'Unable to complete AI explanation right now. Showing local rule-based structural analysis.',
  };
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    scamType: { type: 'string' },
    riskScore: { type: 'integer' },
    verdictHeadline: { type: 'string' },
    summary: { type: 'string' },
    confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] },
    redFlags: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
          severity: { type: 'string', enum: ['info', 'low', 'medium', 'high', 'critical'] },
        },
        required: ['title', 'explanation', 'severity'],
      },
    },
    recommendedActions: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'scamType',
    'riskScore',
    'verdictHeadline',
    'summary',
    'confidence',
    'redFlags',
    'recommendedActions',
  ],
};

const TEXT_TRANSLATION_SCHEMA = {
  type: 'object',
  properties: {
    detectedLanguage: { type: 'string' },
    translatedText: { type: 'string' },
    safetyToneNote: { type: 'string' },
  },
  required: ['detectedLanguage', 'translatedText', 'safetyToneNote'],
};

const REPORT_TRANSLATION_SCHEMA = {
  type: 'object',
  properties: {
    scamType: { type: 'string' },
    verdictHeadline: { type: 'string' },
    summary: { type: 'string' },
    redFlags: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
          severity: { type: 'string' },
        },
        required: ['title', 'explanation', 'severity'],
      },
    },
    recommendedActions: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['scamType', 'verdictHeadline', 'summary', 'redFlags', 'recommendedActions'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'CYBERKAVACH' });
  });

  app.get('/api/offline-demo', (_req, res) => {
    const html = buildPortableOfflineDemoHtml();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${OFFLINE_DEMO_FILENAME}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  });

  app.post('/api/analyze', async (req, res) => {
    const body = (req.body ?? {}) as {
      scanType?: unknown;
      content?: unknown;
      language?: unknown;
      redactPii?: unknown;
    };

    const scanType = body.scanType;
    if (scanType !== 'message' && scanType !== 'url' && scanType !== 'qr') {
      res.status(400).json({ error: 'Invalid scanType. Expected message, url, or qr.' });
      return;
    }

    if (typeof body.content !== 'string' || body.content.trim().length < 3) {
      res.status(400).json({ error: 'Please provide at least 3 characters of content to analyze.' });
      return;
    }

    const trimmed = body.content.trim().slice(0, 6000);
    const language = typeof body.language === 'string' && body.language.trim() ? body.language.trim() : 'en';
    const redactPii = body.redactPii !== false;

    const redaction = redactPii
      ? redactSensitiveInfo(trimmed)
      : { redactedText: trimmed, redactionCount: 0, detectedTypes: [] };

    const urlHeuristic = scanType === 'url' ? analyzeUrlHeuristics(trimmed) : undefined;
    const msgHeuristic = scanType === 'message' ? analyzeMessageHeuristics(trimmed) : undefined;
    const qrHeuristic = scanType === 'qr' ? analyzeQrPayload(trimmed) : undefined;

    const heuristicScore =
      urlHeuristic?.riskScore ?? msgHeuristic?.riskScore ?? qrHeuristic?.riskScore ?? 0;
    const heuristicSignals =
      urlHeuristic?.signals ?? msgHeuristic?.signals ?? qrHeuristic?.signals ?? [];

    const languageName = getLanguagePromptName(language);

    const systemInstruction = `You are CYBERKAVACH, a calm, trustworthy, privacy-first digital security analyst.
Analyze the submitted ${scanType} text or payload strictly from its text and structural signals (never assume you visited any URL).
Respond ONLY in valid JSON matching the schema.
Write all human-readable strings (scamType, verdictHeadline, summary, redFlags[].title, redFlags[].explanation, recommendedActions[]) in clear, plain-language ${languageName} suitable for everyday users and seniors.
Never guarantee absolute safety even for low-risk items; frame scores as risk indicators and remind users to verify independently when financial or sensitive actions are requested.
Preserve any [REDACTED_*] tokens verbatim if referenced.`;

    const prompt = JSON.stringify({
      scanType,
      targetLanguage: languageName,
      redactedContent: redaction.redactedText,
      heuristicScore,
      heuristicSignals: heuristicSignals.map((s) => ({
        title: s.title,
        detail: s.detail,
        severity: s.severity,
        weight: s.weight,
      })),
      urlStructure: urlHeuristic
        ? {
            protocol: urlHeuristic.protocol,
            hostname: urlHeuristic.hostname,
            tld: urlHeuristic.tld,
            isTrustedDomain: urlHeuristic.isTrustedDomain,
          }
        : undefined,
      upiStructure: qrHeuristic?.upiDetails,
    });

    try {
      const aiData = await runGeminiJsonInteraction({
        systemInstruction,
        prompt,
        schema: ANALYSIS_RESPONSE_SCHEMA,
      });

      const rawAiScore =
        typeof aiData.riskScore === 'number' && Number.isFinite(aiData.riskScore)
          ? Math.max(0, Math.min(100, Math.round(aiData.riskScore)))
          : heuristicScore;

      const combinedScore = mergeAiAndHeuristicScores(heuristicScore, rawAiScore);
      const confidence =
        aiData.confidence === 'High' || aiData.confidence === 'Medium' || aiData.confidence === 'Low'
          ? aiData.confidence
          : heuristicSignals.length >= 2
            ? 'High'
            : 'Medium';

      const redFlags = Array.isArray(aiData.redFlags)
        ? aiData.redFlags
            .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
            .map((item) => ({
              title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Risk Signal',
              explanation:
                typeof item.explanation === 'string' && item.explanation.trim()
                  ? item.explanation.trim()
                  : '',
              severity: typeof item.severity === 'string' ? item.severity : 'medium',
            }))
        : heuristicSignals.map((s) => ({
            title: s.title,
            explanation: s.detail,
            severity: s.severity,
          }));

      const recommendedActions = Array.isArray(aiData.recommendedActions)
        ? aiData.recommendedActions.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0
          )
        : [
            'Do not click unverified links or enter OTP/UPI PIN codes.',
            'Verify through the official app or helpline number printed on your card.',
          ];

      res.json({
        scanType: scanType as ScanType,
        language,
        riskScore: combinedScore,
        heuristicScore,
        aiRiskScore: rawAiScore,
        riskLevel: classifyRiskLevel(combinedScore),
        scamType:
          typeof aiData.scamType === 'string' && aiData.scamType.trim()
            ? aiData.scamType.trim()
            : msgHeuristic?.detectedCategory ?? 'Security Inspection',
        verdictHeadline:
          typeof aiData.verdictHeadline === 'string' && aiData.verdictHeadline.trim()
            ? aiData.verdictHeadline.trim()
            : 'Security Assessment Complete',
        summary:
          typeof aiData.summary === 'string' && aiData.summary.trim()
            ? aiData.summary.trim()
            : 'Review the flagged indicators and recommended actions below before proceeding.',
        confidence,
        redFlags,
        recommendedActions,
        heuristicSignals,
        urlHeuristic,
        msgHeuristic,
        qrHeuristic,
        redaction,
        analyzedAt: new Date().toISOString(),
        analysisMode: 'ai_hybrid',
      });
    } catch (err) {
      const mapped = mapGeminiHttpError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/translate', async (req, res) => {
    const body = (req.body ?? {}) as {
      mode?: unknown;
      content?: unknown;
      targetLanguage?: unknown;
      sourceLanguage?: unknown;
      redactPii?: unknown;
      report?: unknown;
    };

    const targetLanguageRaw = typeof body.targetLanguage === 'string' ? body.targetLanguage.trim() : 'en';
    if (!isSupportedTranslationLanguage(targetLanguageRaw)) {
      res.status(400).json({ error: 'Unsupported target translation language.' });
      return;
    }

    const targetOption = getTranslationLanguageOption(targetLanguageRaw);
    const targetLanguagePrompt = getLanguagePromptName(targetLanguageRaw);
    const targetLanguageLabel = `${targetOption.nativeLabel} (${targetOption.label})`;

    if (body.mode === 'report') {
      const report = body.report as Record<string, unknown> | undefined;
      if (!report || typeof report !== 'object') {
        res.status(400).json({ error: 'Missing report payload to translate.' });
        return;
      }

      const systemInstruction = `You are CYBERKAVACH's multilingual security translator.
Translate all fields of this security analysis report accurately into ${targetLanguagePrompt} while keeping technical terms clear for everyday users.
Preserve any URLs, UPI IDs, and [REDACTED_*] tokens untouched.
Return ONLY valid JSON matching the schema.`;

      try {
        const translatedReport = await runGeminiJsonInteraction({
          systemInstruction,
          prompt: JSON.stringify({
            targetLanguage: targetLanguagePrompt,
            report: {
              scamType: report.scamType ?? '',
              verdictHeadline: report.verdictHeadline ?? '',
              summary: report.summary ?? '',
              redFlags: Array.isArray(report.redFlags) ? report.redFlags : [],
              recommendedActions: Array.isArray(report.recommendedActions)
                ? report.recommendedActions
                : [],
            },
          }),
          schema: REPORT_TRANSLATION_SCHEMA,
        });

        res.json({
          translatedReport,
          targetLanguageLabel,
        });
      } catch (err) {
        const mapped = mapGeminiHttpError(err);
        res.status(mapped.status).json({ error: mapped.message });
      }
      return;
    }

    // Default: text translation mode
    const validation = validateTranslationText(body.content);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error ?? 'Invalid text to translate.' });
      return;
    }

    const redactPii = body.redactPii !== false;
    const redaction = redactPii
      ? redactSensitiveInfo(validation.normalizedText)
      : { redactedText: validation.normalizedText, redactionCount: 0, detectedTypes: [] };

    const sourceHint =
      typeof body.sourceLanguage === 'string' && body.sourceLanguage !== 'auto'
        ? getLanguagePromptName(body.sourceLanguage)
        : 'Auto-detect';

    const systemInstruction = `You are CYBERKAVACH's multilingual safety translator.
Translate the provided message accurately into ${targetLanguagePrompt}.
Preserve URLs, domain names, UPI IDs, and any [REDACTED_OTP], [REDACTED_PHONE], [REDACTED_EMAIL], [REDACTED_CARD], [REDACTED_PAN], or [REDACTED_ID] placeholders verbatim without translating or altering them.
In "safetyToneNote", write one concise sentence in ${targetLanguagePrompt} noting whether the message uses urgency, reward lures, payment pressure, or neutral informational tone.
Respond ONLY in valid JSON matching the schema.`;

    try {
      const aiTranslation = await runGeminiJsonInteraction({
        systemInstruction,
        prompt: JSON.stringify({
          sourceLanguageHint: sourceHint,
          targetLanguage: targetLanguagePrompt,
          text: redaction.redactedText,
        }),
        schema: TEXT_TRANSLATION_SCHEMA,
      });

      const translatedText =
        typeof aiTranslation.translatedText === 'string' ? aiTranslation.translatedText.trim() : '';
      if (!translatedText) {
        res.status(502).json({ error: 'Translation service returned an empty translation.' });
        return;
      }

      res.json({
        detectedLanguage:
          typeof aiTranslation.detectedLanguage === 'string' && aiTranslation.detectedLanguage.trim()
            ? aiTranslation.detectedLanguage.trim()
            : sourceHint === 'Auto-detect'
              ? 'Detected'
              : sourceHint,
        targetLanguage: targetOption.code,
        targetLanguageLabel,
        translatedText,
        safetyToneNote:
          typeof aiTranslation.safetyToneNote === 'string'
            ? aiTranslation.safetyToneNote.trim()
            : '',
        redaction,
        translatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const mapped = mapGeminiHttpError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CYBERKAVACH server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CYBERKAVACH server:', err);
  process.exit(1);
});
