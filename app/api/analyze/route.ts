import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const ANALYSIS_STAGES = [
  "Reading PDF structure...",
  "Identifying building systems...",
  "Extracting envelope & facade data...",
  "Analysing HVAC & MEP systems...",
  "Running EN 15978 LCA modules A1–D...",
  "Assessing BREEAM credits...",
  "Computing embodied carbon...",
  "Generating system diagnosis...",
  "Scoring energy performance (EPBD)...",
  "Finalising report...",
];

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  const formData = await req.formData();
  const files = formData.getAll("files") as File[];
  const metadata = JSON.parse((formData.get("metadata") as string) ?? "{}");

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: object) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      try {
        if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "your_api_key_here") {
          send("error", { message: "ANTHROPIC_API_KEY not configured. Add it to .env.local and restart the server." });
          controller.close();
          return;
        }

        const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

        // Convert PDFs to base64 content blocks
        const docBlocks: Anthropic.MessageParam["content"] = [];
        for (const file of files) {
          const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
          const isDoc = file.name.toLowerCase().endsWith(".doc") || file.name.toLowerCase().endsWith(".docx");

          if (isPdf || isDoc) {
            if (file.size > 30 * 1024 * 1024) {
              send("warning", { message: `${file.name} is over 30MB — skipping. Convert to a smaller PDF if possible.` });
              continue;
            }
            const bytes = await file.arrayBuffer();
            const base64 = Buffer.from(bytes).toString("base64");
            send("stage", { stage: `Uploading ${file.name}...`, progress: 5 });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            docBlocks.push({
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: base64 },
            } as any);
          }
        }

        if (docBlocks.length === 0) {
          send("error", { message: "No readable PDF or document files found. Please upload a PDF plan or Memoria Descritiva." });
          controller.close();
          return;
        }

        send("stage", { stage: ANALYSIS_STAGES[0], progress: 10 });

        const prompt = `You are an expert building sustainability engineer specialising in EN 15978 Life Cycle Assessment, BREEAM assessment (European), and EU energy performance regulations (EPBD).

Analyse the uploaded architectural plans and/or Memoria Descritiva carefully. Extract real information from the documents — do NOT invent data not present in the plans.

Building metadata provided by the user:
- Project Name: ${metadata.projectName || "Not specified"}
- Building Type: ${metadata.buildingType || "Not specified"}
- Gross Floor Area: ${metadata.grossFloorArea ? `${metadata.grossFloorArea} ${metadata.unit || "m²"}` : "Not specified"}
- Location: ${metadata.location || "Not specified"}
- Construction Year: ${metadata.constructionYear || "Not specified"}
- BREEAM Target: ${metadata.breeamTarget || "Not specified"}
- Systems to analyse: ${(metadata.systems || []).join(", ") || "All systems"}

Return ONLY a valid JSON object (no markdown, no prose before or after) with this structure:

{
  "summary": "2-3 sentence overview of what was found in the plans",
  "carbonKpis": [
    {"label": "Total Embodied Carbon", "value": "12.4", "unit": "kgCO₂e/m²/yr", "grade": "A+", "delta": "-18% vs EN 15978 European average"},
    {"label": "Operational Carbon", "value": "28.7", "unit": "kgCO₂e/m²/yr", "grade": "A", "delta": "-12% vs EPBD benchmark"},
    {"label": "Whole-Life Carbon", "value": "41.1", "unit": "kgCO₂e/m²/yr", "grade": "A", "delta": "-15% vs baseline"},
    {"label": "Module A1–A3", "value": "8.9", "unit": "kgCO₂e/m²", "grade": "B", "delta": "products & construction stage"}
  ],
  "breeam": {
    "score": 78.4,
    "rating": "Excellent",
    "credits": {"achieved": 63, "available": 80}
  },
  "lcaModules": [
    {"id": "A1", "label": "A1 Raw mat.", "value": 3.2, "phase": "A"},
    {"id": "A2", "label": "A2 Transport", "value": 0.8, "phase": "A"},
    {"id": "A3", "label": "A3 Manufacturing", "value": 4.9, "phase": "A"},
    {"id": "A4", "label": "A4 Transport", "value": 0.4, "phase": "A"},
    {"id": "A5", "label": "A5 Construction", "value": 1.1, "phase": "A"},
    {"id": "B1", "label": "B1 Use", "value": 0.2, "phase": "B"},
    {"id": "B2", "label": "B2 Maintenance", "value": 0.8, "phase": "B"},
    {"id": "B4", "label": "B4 Replacement", "value": 2.1, "phase": "B"},
    {"id": "B6", "label": "B6 Energy use", "value": 28.7, "phase": "B"},
    {"id": "C2", "label": "C2 Transport", "value": 0.3, "phase": "C"},
    {"id": "C3", "label": "C3 Waste proc.", "value": 0.4, "phase": "C"},
    {"id": "C4", "label": "C4 Disposal", "value": 0.2, "phase": "C"},
    {"id": "D", "label": "D Beyond", "value": -1.8, "phase": "D"}
  ],
  "diagnosis": [
    {
      "system": "Building Envelope",
      "icon": "Layers",
      "score": 72,
      "issues": [
        {
          "severity": "High",
          "metric": "U-value X W/m²K (target: Y W/m²K)",
          "message": "Specific issue found in the plans",
          "recommendation": "Specific recommendation referencing EN/BREEAM standard"
        }
      ]
    },
    {
      "system": "HVAC Systems",
      "icon": "Thermometer",
      "score": 65,
      "issues": []
    },
    {
      "system": "Electrical Systems",
      "icon": "Zap",
      "score": 80,
      "issues": []
    },
    {
      "system": "Plumbing & Sanitation",
      "icon": "Droplets",
      "score": 75,
      "issues": []
    },
    {
      "system": "Lighting",
      "icon": "Sun",
      "score": 85,
      "issues": []
    },
    {
      "system": "Structure",
      "icon": "Building2",
      "score": 70,
      "issues": []
    }
  ],
  "breeamCategories": [
    {"category": "Energy (Ene)", "achieved": 10, "available": 15},
    {"category": "Materials (Mat)", "achieved": 9, "available": 12},
    {"category": "Water (Wat)", "achieved": 5, "available": 6},
    {"category": "Health & Wellbeing (Hea)", "achieved": 12, "available": 15},
    {"category": "Management (Man)", "achieved": 8, "available": 12},
    {"category": "Waste (Wst)", "achieved": 4, "available": 7},
    {"category": "Land Use (LE)", "achieved": 4, "available": 5},
    {"category": "Pollution (Pol)", "achieved": 6, "available": 6},
    {"category": "Transport (Tra)", "achieved": 5, "available": 8}
  ]
}

Use ONLY data found in the uploaded documents. If a value cannot be determined from the plans, use a reasonable estimate for the building type and note it in the recommendation. Issue severity: Critical = code/norm violation, High = BREEAM credit at risk, Medium = optimisation opportunity, Low = minor improvement.`;

        // Send progress stages while streaming
        let stageIdx = 1;
        const stageInterval = setInterval(() => {
          if (stageIdx < ANALYSIS_STAGES.length - 1) {
            const progress = 10 + Math.round((stageIdx / ANALYSIS_STAGES.length) * 80);
            send("stage", { stage: ANALYSIS_STAGES[stageIdx++], progress });
          }
        }, 2200);

        const analysisStream = client.messages.stream({
          model: "claude-opus-4-6",
          max_tokens: 16000,
          messages: [
            {
              role: "user",
              content: [
                ...(docBlocks as Anthropic.ContentBlockParam[]),
                { type: "text", text: prompt },
              ],
            },
          ],
        });

        const finalMessage = await analysisStream.finalMessage();
        clearInterval(stageInterval);

        send("stage", { stage: "Finalising report...", progress: 95 });

        // Extract JSON from the response
        let analysisData = null;
        for (const block of finalMessage.content) {
          if (block.type === "text") {
            const jsonMatch = block.text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              try {
                analysisData = JSON.parse(jsonMatch[0]);
              } catch {
                // try to find valid JSON subset
                const lines = jsonMatch[0].split("\n");
                for (let i = lines.length; i > 0; i--) {
                  try {
                    analysisData = JSON.parse(lines.slice(0, i).join("\n") + "\n}");
                    break;
                  } catch { /* continue */ }
                }
              }
            }
          }
        }

        if (!analysisData) {
          send("error", { message: "Could not parse analysis output. The PDF may be image-only (scanned) — try a text-based PDF." });
        } else {
          send("result", { data: analysisData });
        }

        controller.close();
      } catch (err) {
        let message = "Analysis failed.";
        if (err instanceof Anthropic.AuthenticationError) {
          message = "Invalid API key. Check ANTHROPIC_API_KEY in .env.local.";
        } else if (err instanceof Anthropic.RateLimitError) {
          message = "Rate limit reached. Try again in a moment.";
        } else if (err instanceof Anthropic.BadRequestError) {
          message = `Bad request: ${err.message}`;
        } else if (err instanceof Anthropic.APIError) {
          message = `API error ${err.status}: ${err.message}`;
        } else if (err instanceof Error) {
          message = err.message;
        }
        console.error("[analyze] error:", message);
        send("error", { message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
