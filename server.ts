import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!apiKey });
});

// AI Situation Icebreaker Endpoint
app.post("/api/icebreak", async (req, res) => {
  try {
    const { situation, moodLevel = 7, category = "all" } = req.body;

    if (!situation || typeof situation !== "string" || !situation.trim()) {
      return res.status(400).json({ error: "Please provide a situation description." });
    }

    if (!ai) {
      // Return structured fallback response if key is missing
      return res.json({
        summary: "Take a deep breath. Overthinking often amplifies scenarios beyond reality.",
        cbtReframing: {
          title: "Perspective Reset (10/10/10 Rule)",
          insight: `You expressed feeling anxious about: "${situation.trim()}". Ask yourself: Will this matter in 10 days? In 10 months? In 10 years? Most catastrophic thoughts reflect temporary stress, not permanent reality.`,
          exercisePrompt: "Write down the absolute worst case, then the most likely case, and notice the difference."
        },
        microAction: {
          title: "2-Minute Physical Reset",
          action: "Stand up immediately, stretch your arms high, and drink a full glass of cold water.",
          whyItWorks: "Changing your posture and temperature activates the vagus nerve and interrupts mental loops."
        },
        hobbyPivot: {
          title: "Tactile Distraction",
          activity: "Doodle freely on paper or spend 5 minutes organizing 1 drawer or playlist.",
          sensoryFocus: "Notice the texture of paper or sound of music rather than internal dialogue."
        },
        groundingMantra: "I am feeling stress right now, but feelings are temporary thoughts, not fixed facts."
      });
    }

    const prompt = `
You are an expert, empathetic mental health assistant and cognitive behavioral tool for "The Icebreaker" app.
The user is experiencing anxiety or overthinking (Anxiety Intensity: ${moodLevel}/10).
They described their current situation: "${situation.trim()}".

Generate a soothing, deeply empathetic, highly practical and structured response to "break the ice" on their anxiety loop.
Divide your advice into 4 distinct, actionable components:
1. cbtReframing: A compassionate cognitive reframe or perspective check (e.g., 10/10/10 rule, challenging catastrophic assumptions, or identifying cognitive distortions gently).
2. microAction: A 2-minute immediate micro-decision or tiny actionable step to cut through decision paralysis or panic.
3. hobbyPivot: A creative, engaging, tactile hobby or sensory distraction tailored specifically to break this kind of thought loop.
4. groundingMantra: A concise, comforting, memorable statement of truth to anchor them.

Keep the tone gentle, non-judgmental, grounded, concise, and clear. Avoid overly clinical jargon.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A short 1-2 sentence validating and comforting opening statement.",
            },
            cbtReframing: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                insight: { type: Type.STRING, description: "Compassionate CBT insight or perspective reframe" },
                exercisePrompt: { type: Type.STRING, description: "A quick mental question or reflection tool" },
              },
              required: ["title", "insight", "exercisePrompt"],
            },
            microAction: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                action: { type: Type.STRING, description: "A simple 2-minute actionable micro-step" },
                whyItWorks: { type: Type.STRING, description: "Why this physical/mental micro-action stops spiraling" },
              },
              required: ["title", "action", "whyItWorks"],
            },
            hobbyPivot: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                activity: { type: Type.STRING, description: "Engaging hobby or distraction technique" },
                sensoryFocus: { type: Type.STRING, description: "What sensory detail to focus on during activity" },
              },
              required: ["title", "activity", "sensoryFocus"],
            },
            groundingMantra: {
              type: Type.STRING,
              description: "A short 1-line grounding affirmation",
            },
          },
          required: ["summary", "cbtReframing", "microAction", "hobbyPivot", "groundingMantra"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No text returned from Gemini API");
    }

    const data = JSON.parse(text);
    return res.json(data);
  } catch (error: any) {
    console.error("Error generating icebreaker solution:", error);
    return res.status(500).json({
      error: "Failed to generate tailored solution.",
      message: error.message || "An unexpected error occurred.",
    });
  }
});

// AI Decision Comparison Matrix Endpoint
app.post("/api/decision-matrix", async (req, res) => {
  try {
    const { dilemma, optionA, optionB } = req.body;

    if (!dilemma || typeof dilemma !== "string" || !dilemma.trim()) {
      return res.status(400).json({ error: "Please provide a decision dilemma." });
    }

    const titleA = optionA?.title || "Option A";
    const titleB = optionB?.title || "Option B";

    if (!ai) {
      return res.json({
        id: "decision-" + Date.now(),
        createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        dilemma: dilemma.trim(),
        options: [
          {
            id: "opt-a",
            title: titleA,
            shortTermComfort: optionA?.shortTermComfort || 4,
            longTermPeace: optionA?.longTermPeace || 9,
            bestCase: optionA?.bestCase || "Clear progress and growth",
            worstCase: optionA?.worstCase || "Brief uncomfortable transition",
            valuesAlignment: optionA?.valuesAlignment || "Growth & Values",
            emotionalToll: optionA?.emotionalToll || 3,
            proPoints: ["High long-term peace", "Value-driven action"],
            conPoints: ["Requires short-term courage"],
            netScore: 8.5,
          },
          {
            id: "opt-b",
            title: titleB,
            shortTermComfort: optionB?.shortTermComfort || 8,
            longTermPeace: optionB?.longTermPeace || 3,
            bestCase: optionB?.bestCase || "Temporary comfort today",
            worstCase: optionB?.worstCase || "Ongoing overthinking spiral for weeks",
            valuesAlignment: optionB?.valuesAlignment || "Fear-Driven",
            emotionalToll: optionB?.emotionalToll || 8,
            proPoints: ["Easy short-term comfort"],
            conPoints: ["Leaves overthinking unresolved"],
            netScore: 4.2,
          },
        ],
        verdict: {
          recommendedOptionTitle: titleA,
          headline: `Commit to "${titleA}" to cut analysis paralysis.`,
          reasoning: `"${titleA}" serves your long-term peace and aligns with personal values, whereas "${titleB}" merely postpones anxiety and keeps you spiraling.`,
          clarityMantra: "A firm decision brings peace; endless deliberation breeds anxiety.",
        },
      });
    }

    const prompt = `
You are a firm, reassuring decision-making coach and cognitive behavioral expert helping a user break overthinking analysis paralysis.
The user is struggling with this dilemma: "${dilemma.trim()}".
They are weighing:
1. "${titleA}" (Short-term comfort: ${optionA?.shortTermComfort}/10, Long-term peace: ${optionA?.longTermPeace}/10)
2. "${titleB}" (Short-term comfort: ${optionB?.shortTermComfort}/10, Long-term peace: ${optionB?.longTermPeace}/10)

Analyze this decision objectively. Cut through fear-driven overthinking. Provide a clear, decisive verdict recommending ONE option to help them make a firm commitment and find peace.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dilemma: { type: Type.STRING },
            verdict: {
              type: Type.OBJECT,
              properties: {
                recommendedOptionTitle: { type: Type.STRING },
                headline: { type: Type.STRING, description: "Clear, bold 1-sentence decision recommendation" },
                reasoning: { type: Type.STRING, description: "Why this choice breaks overthinking and serves long-term peace" },
                clarityMantra: { type: Type.STRING, description: "A reassuring 1-line grounding mantra for this choice" },
              },
              required: ["recommendedOptionTitle", "headline", "reasoning", "clarityMantra"],
            },
          },
          required: ["dilemma", "verdict"],
        },
      },
    });

    const text = response.text;
    const data = JSON.parse(text || "{}");
    return res.json({
      id: "decision-" + Date.now(),
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      dilemma: dilemma.trim(),
      options: [
        {
          id: "opt-a",
          title: titleA,
          shortTermComfort: optionA?.shortTermComfort || 4,
          longTermPeace: optionA?.longTermPeace || 9,
          bestCase: optionA?.bestCase || "Clear progress",
          worstCase: optionA?.worstCase || "Mild temporary awkwardness",
          valuesAlignment: optionA?.valuesAlignment || "Growth & Values",
          emotionalToll: optionA?.emotionalToll || 3,
          proPoints: ["High long-term peace"],
          conPoints: ["Brief discomfort"],
          netScore: 8.5,
        },
        {
          id: "opt-b",
          title: titleB,
          shortTermComfort: optionB?.shortTermComfort || 8,
          longTermPeace: optionB?.longTermPeace || 3,
          bestCase: optionB?.bestCase || "Short-term relief",
          worstCase: optionB?.worstCase || "Prolonged overthinking",
          valuesAlignment: optionB?.valuesAlignment || "Fear-Driven",
          emotionalToll: optionB?.emotionalToll || 8,
          proPoints: ["Short-term comfort"],
          conPoints: ["Prolongs spiral"],
          netScore: 4.2,
        },
      ],
      verdict: data.verdict,
    });
  } catch (error: any) {
    console.error("Error in decision matrix API:", error);
    return res.status(500).json({ error: "Failed to analyze decision." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
