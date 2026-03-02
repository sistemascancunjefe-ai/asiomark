/**
 * ASIO Platform — Gemini API Route (Astro SSR)
 * Archivo: apps/marketing/src/pages/api/gemini.ts
 *
 * ✅ FIX P0: apiKey en variable de entorno GEMINI_API_KEY
 *            Equivalente al Netlify Function pero en Astro SSR
 *
 * Requiere: output: 'server' o 'hybrid' en astro.config.mjs
 *
 * Env vars necesarias (en .env o Netlify Dashboard):
 *   GEMINI_API_KEY=AIza...
 *   PUBLIC_ASIO_WHATSAPP=529989208702
 */

import type { APIRoute } from 'astro';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

export const OPTIONS: APIRoute = () => {
  return new Response(null, { status: 204, headers: CORS });
};

export const POST: APIRoute = async ({ request }) => {
  const apiKey = import.meta.env.GEMINI_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'GEMINI_API_KEY not configured' }),
      { status: 500, headers: CORS }
    );
  }

  let body: {
    model?: string;
    system?: string;
    messages?: Array<{ role: string; parts?: Array<{ text: string }>; content?: string }>;
    structured?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON body' }),
      { status: 400, headers: CORS }
    );
  }

  const {
    model = 'gemini-2.0-flash',
    system = '',
    messages = [],
    structured = false,
  } = body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(
      JSON.stringify({ error: 'messages array required' }),
      { status: 400, headers: CORS }
    );
  }

  const geminiPayload = {
    contents: messages.map(m => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: m.parts ?? [{ text: m.content ?? '' }],
    })),
    systemInstruction: system ? { parts: [{ text: system }] } : undefined,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      ...(structured ? { responseMimeType: 'application/json' } : {}),
    },
  };

  const url = `${GEMINI_BASE}/models/${model}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(geminiPayload),
    });

    const data = await res.json() as {
      candidates?: Array<{ content: { parts: Array<{ text: string }> } }>;
      error?: { message: string };
    };

    if (!res.ok) {
      return new Response(
        JSON.stringify({ error: data.error?.message ?? 'Gemini API error' }),
        { status: res.status, headers: CORS }
      );
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    return new Response(
      JSON.stringify({ text, raw: data }),
      { status: 200, headers: CORS }
    );

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to reach Gemini API', detail: message }),
      { status: 502, headers: CORS }
    );
  }
};
