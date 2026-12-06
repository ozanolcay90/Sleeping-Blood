import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_IMAGE_SIZES = new Set(['1K', '2K', '4K']);
const ALLOWED_IMAGE_ASPECTS = new Set(['16:9', '4:3', '1:1', '3:4', '9:16']);
const ALLOWED_VIDEO_ASPECTS = new Set(['16:9', '9:16']);
const ALLOWED_VIDEO_DURATIONS = new Set(['5s', '8s', '10s', '15s']);
const ALLOWED_VIDEO_RESOLUTIONS = new Set(['720p', '1080p']);

const GENERATED_ASSETS_DIR = path.resolve(__dirname, 'src', 'assets', 'images');

function getGeminiClient(apiVersion?: 'v1' | 'v1beta'): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add a Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ResolvedInlineImage {
  data: string;
  mimeType: string;
}

function resolveReferenceImage(src: string): ResolvedInlineImage | null {
  if (!src || typeof src !== 'string') return null;

  // Support base64 data URLs uploaded or previously generated in session
  const dataUrlMatch = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1],
      data: dataUrlMatch[2].replace(/\s/g, ''),
    };
  }

  // Safely resolve built-in reference images under /src/assets/images/
  if (src.startsWith('/src/assets/images/')) {
    const filename = path.basename(src);
    const fullPath = path.resolve(GENERATED_ASSETS_DIR, filename);
    if (!fullPath.startsWith(GENERATED_ASSETS_DIR + path.sep)) {
      return null;
    }
    if (fs.existsSync(fullPath)) {
      const ext = path.extname(fullPath).toLowerCase();
      const mimeType =
        ext === '.png'
          ? 'image/png'
          : ext === '.webp'
            ? 'image/webp'
            : 'image/jpeg';
      const data = fs.readFileSync(fullPath).toString('base64');
      return { data, mimeType };
    }
  }

  return null;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Quota exhausted or paid-tier API key required for this model. Select a billing-enabled API key in Settings > Secrets to render 1K–4K images and Omni Flash video.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API key permission denied or invalid. Please check or select a valid billing-enabled Gemini API key in Settings > Secrets.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: raw,
    };
  }
  return {
    status: 500,
    message: raw || 'An unexpected error occurred while calling the Gemini API.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Continuity Image Generation (fast: gemini-3.1-flash-lite-image | pro: gemini-nano-banana-2.1 1K/2K/4K)
  app.post('/api/generate-image', async (req, res) => {
    try {
      const {
        prompt,
        imageSize = '2K',
        aspectRatio = '16:9',
        qualityMode = 'pro',
        referenceImages = [],
      } = req.body ?? {};

      if (typeof prompt !== 'string' || prompt.trim().length < 8) {
        return res.status(400).json({ error: 'Prompt must be at least 8 characters.' });
      }
      if (qualityMode !== 'fast' && qualityMode !== 'pro') {
        return res.status(400).json({ error: 'qualityMode must be fast or pro.' });
      }
      if (qualityMode === 'pro' && !ALLOWED_IMAGE_SIZES.has(imageSize)) {
        return res.status(400).json({ error: 'imageSize must be 1K, 2K, or 4K.' });
      }
      if (!ALLOWED_IMAGE_ASPECTS.has(aspectRatio)) {
        return res.status(400).json({ error: 'Unsupported aspectRatio.' });
      }

      const ai = getGeminiClient();
      const parts: Array<
        | { inlineData: { data: string; mimeType: string } }
        | { text: string }
      > = [];

      const refs = Array.isArray(referenceImages) ? referenceImages.slice(0, 6) : [];
      for (const refSrc of refs) {
        const resolved = resolveReferenceImage(refSrc);
        if (resolved) {
          parts.push({
            inlineData: {
              data: resolved.data,
              mimeType: resolved.mimeType,
            },
          });
        }
      }

      parts.push({ text: prompt.trim() });

      const requestParams =
        qualityMode === 'fast'
          ? {
              model: 'gemini-3.1-flash-lite-image',
              contents: { parts },
              config: {
                imageConfig: {
                  aspectRatio,
                },
              },
            }
          : {
              model: 'gemini-nano-banana-2.1',
              contents: { parts },
              config: {
                imageConfig: {
                  aspectRatio,
                  imageSize,
                },
              },
            };

      let response;
      try {
        response = await ai.models.generateContent(requestParams);
      } catch (firstErr) {
        const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
        if (msg.includes('404') || msg.includes('NOT_FOUND') || msg.includes('v1beta')) {
          const betaAi = getGeminiClient('v1beta');
          response = await betaAi.models.generateContent(requestParams);
        } else {
          throw firstErr;
        }
      }

      let imageUrl: string | null = null;
      let mimeType = 'image/png';
      let notes = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          mimeType = part.inlineData.mimeType ?? 'image/png';
          imageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
        } else if (part.text) {
          notes += part.text;
        }
      }

      if (!imageUrl) {
        return res.status(502).json({
          error: 'Model returned no image output. Try simplifying your scene prompt.',
          notes,
        });
      }

      return res.json({
        imageUrl,
        mimeType,
        imageSize: qualityMode === 'fast' ? 'Standard' : imageSize,
        qualityMode,
        aspectRatio,
        notes: notes.trim(),
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Video Generation via Interactions API (gemini-omni-1.2-flash, 16:9 or 9:16)
  app.post('/api/generate-video', async (req, res) => {
    try {
      const {
        prompt,
        aspectRatio = '16:9',
        duration = '8s',
        resolution = '720p',
        referenceImages = [],
      } = req.body ?? {};

      if (typeof prompt !== 'string' || prompt.trim().length < 8) {
        return res.status(400).json({ error: 'Prompt must be at least 8 characters.' });
      }
      if (!ALLOWED_VIDEO_ASPECTS.has(aspectRatio)) {
        return res
          .status(400)
          .json({ error: 'Video aspectRatio must be 16:9 (landscape) or 9:16 (portrait).' });
      }
      if (!ALLOWED_VIDEO_DURATIONS.has(duration)) {
        return res.status(400).json({ error: 'Unsupported video duration.' });
      }
      if (!ALLOWED_VIDEO_RESOLUTIONS.has(resolution)) {
        return res.status(400).json({ error: 'Unsupported video resolution.' });
      }

      // Omni Flash Interactions API requires v1beta on @google/genai >= 3.x
      const ai = getGeminiClient('v1beta');
      const refs = Array.isArray(referenceImages) ? referenceImages.slice(0, 6) : [];
      const resolvedRefs = refs
        .map((src) => resolveReferenceImage(src))
        .filter((r): r is ResolvedInlineImage => Boolean(r));

      const inputContent:
        | string
        | Array<
            | { type: 'image'; mime_type: string; data: string }
            | { type: 'text'; text: string }
          > =
        resolvedRefs.length > 0
          ? [
              ...resolvedRefs.map((ref) => ({
                type: 'image' as const,
                mime_type: ref.mimeType,
                data: ref.data,
              })),
              {
                type: 'text' as const,
                text: prompt.trim(),
              },
            ]
          : prompt.trim();

      const interaction = (await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: inputContent,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: aspectRatio,
            duration,
            resolution,
          },
        } as Parameters<typeof ai.interactions.create>[0],
        { timeout: 300000 }
      )) as {
        output_video?: { data?: string; uri?: string; mime_type?: string } | null;
      };

      const videoPart = interaction.output_video;
      if (!videoPart || (!videoPart.data && !videoPart.uri)) {
        return res.status(502).json({
          error: 'Video interaction completed without video output. Please try again.',
        });
      }

      const mimeType = videoPart.mime_type || 'video/mp4';
      const videoUrl = videoPart.data
        ? `data:${mimeType};base64,${videoPart.data}`
        : videoPart.uri;

      return res.json({
        videoUrl,
        mimeType,
        aspectRatio,
        duration,
        resolution,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Extract Characters & Cohesive Style Guides from Custom Story Text (gemini-4-hydrogen)
  app.post('/api/analyze-story', async (req, res) => {
    try {
      const { storyText } = req.body ?? {};
      if (typeof storyText !== 'string' || storyText.trim().length < 40) {
        return res
          .status(400)
          .json({ error: 'Please paste at least 40 characters of story or scenario text.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze the following story excerpt and extract up to 4 characters with complete visual continuity style guides (proportions, facial landmarks, eyes, attire, weapons/artifacts, lighting cues, hex palette, and do-not-drift rules) so an image/video generator renders them identically across every scene.\n\nSTORY EXCERPT:\n${storyText.slice(0, 12000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              characters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    epithet: { type: Type.STRING },
                    faction: { type: Type.STRING },
                    chapterSpan: { type: Type.STRING },
                    roleSummary: { type: Type.STRING },
                    profileSummary: { type: Type.STRING },
                    proportionsAndFace: { type: Type.STRING },
                    eyesAndExpression: { type: Type.STRING },
                    hairAndSilhouette: { type: Type.STRING },
                    attire: { type: Type.STRING },
                    weaponsAndArtifacts: { type: Type.STRING },
                    lightingCue: { type: Type.STRING },
                    negativeGuardrails: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    accentHex: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"characters":[]}').trim());
      return res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Uyuyan Kan Continuity Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
