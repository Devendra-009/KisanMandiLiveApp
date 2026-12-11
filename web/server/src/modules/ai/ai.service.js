import fs from "fs/promises";
import Post from "../post/post.model.js";
import Crop from "../crop/crop.model.js";
import ApiError from "../../utils/ApiError.js";

const average = (values) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

function safeJson(text) {
  const cleaned = String(text || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function buildTrend(cropId) {
  const rows = await Post.find({
    crop: cropId,
    isActive: true,
  })
    .sort({ createdAt: -1 })
    .limit(60)
    .select("price createdAt");

  const prices = rows
    .map((row) => Number(row.price))
    .filter((value) => Number.isFinite(value) && value > 0);

  if (prices.length < 4) {
    return {
      available: false,
      message: "At least 4 active listings are needed for a useful trend estimate.",
      observations: prices.length,
    };
  }

  const windowSize = Math.min(10, Math.floor(prices.length / 2));
  const recent = prices.slice(0, windowSize);
  const previous = prices.slice(windowSize, windowSize * 2);
  const currentAverage = average(recent);
  const previousAverage = average(previous) || currentAverage;
  const changePercent = previousAverage
    ? ((currentAverage - previousAverage) / previousAverage) * 100
    : 0;

  return {
    available: true,
    currentAverage: Math.round(currentAverage),
    previousAverage: Math.round(previousAverage),
    changePercent: Number(changePercent.toFixed(2)),
    direction:
      changePercent > 1 ? "up" : changePercent < -1 ? "down" : "stable",
    min: Math.round(Math.min(...prices)),
    max: Math.round(Math.max(...prices)),
    observations: prices.length,
  };
}

async function callOpenAI({ text, dataUrl = null }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.AI_MODEL || "gpt-5.6-luna";

  const content = [
    {
      type: "input_text",
      text,
    },
  ];

  if (dataUrl) {
    content.push({
      type: "input_image",
      image_url: dataUrl,
      detail: "high",
    });
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text:
                "You are Kisan Mandi AI. Help farmers understand crop photos and market observations. Be cautious and practical. Never claim certainty about crop disease or future price. Return ONLY valid JSON with keys crop, confidence, diagnosis, advice, marketNote. confidence must be a number 0-100 or null.",
            },
          ],
        },
        {
          role: "user",
          content,
        },
      ],
      max_output_tokens: 700,
    }),
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      body?.error?.message ||
      `OpenAI request failed with status ${response.status}`;
    throw new Error(message);
  }

  const output = body.output_text ||
    body.output
      ?.flatMap((item) => item.content || [])
      ?.find((item) => item.type === "output_text")
      ?.text ||
    "";

  return safeJson(output) || {
    crop: "Unknown",
    confidence: null,
    diagnosis: output || "The AI returned no structured analysis.",
    advice: "Use a local agriculture expert for field confirmation.",
    marketNote: "AI response could not be structured.",
  };
}

export const getAIStatus = async () => ({
  configured: Boolean(process.env.OPENAI_API_KEY),
  model: process.env.AI_MODEL || "gpt-5.6-luna",
});

export const getCropInsights = async (cropId) => {
  if (!cropId) throw new ApiError(400, "Crop ID is required");

  const crop = await Crop.findById(cropId).select("name category");
  if (!crop) throw new ApiError(404, "Crop not found");

  const trend = await buildTrend(cropId);

  let ai = null;
  if (process.env.OPENAI_API_KEY && trend.available) {
    try {
      ai = await callOpenAI({
        text: `Analyze the market observation for ${crop.name} (${crop.category}). Data: ${JSON.stringify(
          trend
        )}. Explain the observed direction and uncertainty in farmer-friendly language. This is historical platform listing data, not a guaranteed future forecast.`,
      });
    } catch (error) {
      ai = {
        marketNote: `AI provider is temporarily unavailable: ${error.message}`,
      };
    }
  } else if (!process.env.OPENAI_API_KEY) {
    ai = {
      marketNote:
        "OpenAI is not configured. The direction below is calculated from recent platform listings only.",
    };
  }

  return {
    crop,
    trend,
    ai,
    disclaimer:
      "Price direction is an estimate based on Kisan Mandi listings and optional AI reasoning. Verify local mandi rates before selling.",
  };
};

export const predictCrop = async ({ file, cropHint }) => {
  if (!file) throw new ApiError(400, "Crop image is required");

  const fileBuffer = await fs.readFile(file.path);
  const dataUrl = `data:${file.mimetype};base64,${fileBuffer.toString("base64")}`;
  await fs.unlink(file.path).catch(() => {});

  if (!process.env.OPENAI_API_KEY) {
    return {
      analysis: {
        crop: cropHint || "Not configured",
        confidence: null,
        diagnosis:
          "Image analysis requires an OpenAI API key. The upload itself is working.",
        advice:
          "Add OPENAI_API_KEY to server/.env and restart the backend.",
        marketNote: "After configuration, AI vision will analyze the uploaded image.",
      },
      aiConfigured: false,
    };
  }

  try {
    const analysis = await callOpenAI({
      text: `Identify the agricultural crop in this photo. ${
        cropHint
          ? `The user selected ${cropHint} as an optional hint, but do not assume it is correct.`
          : "No crop hint was provided."
      } Give a confidence score, visible condition/quality observations, and practical next steps. Do not diagnose a disease with certainty.`,
      dataUrl,
    });

    return {
      analysis,
      aiConfigured: true,
    };
  } catch (error) {
    return {
      analysis: {
        crop: cropHint || "Unknown",
        confidence: null,
        diagnosis: `AI analysis failed: ${error.message}`,
        advice: "Check your OpenAI API key, billing, model name, and try again.",
        marketNote: "No reliable AI result was produced.",
      },
      aiConfigured: true,
    };
  }
};
