import cors from "cors";
import express from "express";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  createCategory,
  createCourse,
  createActivity,
  createModule,
  deleteActivity,
  deleteCategory,
  deleteCourse,
  deleteModule,
  getPublishedCatalog,
  listAgeTiers,
  prisma,
  publishSnapshot,
  updateCategory,
  updateCourse,
  updateModule
} from "./catalogRepository.js";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID ?? "21m00Tcm4TlvDq8ikWAM";
const MODEL_ID = "eleven_turbo_v2_5";
const apiDir = path.dirname(fileURLToPath(import.meta.url));
const audioDir = path.resolve(apiDir, "../../../web/public/audio");

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/catalog/published", async (_req, res, next) => {
  try {
    res.json(await getPublishedCatalog());
  } catch (error) {
    next(error);
  }
});

app.get("/admin/courses", async (_req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        categories: {
          orderBy: { order: "asc" },
          include: {
            modules: {
              orderBy: { order: "asc" },
              include: { activities: { orderBy: { order: "asc" } } }
            }
          }
        }
      },
      orderBy: { title: "asc" }
    });

    res.json(courses);
  } catch (error) {
    next(error);
  }
});

app.post("/admin/courses", async (req, res, next) => {
  try {
    const { title, description, status, version } = req.body as {
      title?: string;
      description?: string;
      status?: string;
      version?: number;
    };
    if (!title) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    const created = await createCourse({
      id: randomUUID(),
      title,
      description: description ?? "",
      status: status ?? "draft",
      version: typeof version === "number" ? version : 1
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

app.patch("/admin/courses/:id", async (req, res, next) => {
  try {
    const updated = await updateCourse(req.params.id, req.body as {
      title?: string;
      description?: string;
      status?: string;
      version?: number;
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

app.delete("/admin/courses/:id", async (req, res, next) => {
  try {
    await deleteCourse(req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.get("/admin/assets", async (_req, res, next) => {
  try {
    res.json(await prisma.asset.findMany({ orderBy: { label: "asc" } }));
  } catch (error) {
    next(error);
  }
});

app.get("/admin/age-tiers", async (_req, res, next) => {
  try {
    res.json(await listAgeTiers());
  } catch (error) {
    next(error);
  }
});

app.post("/admin/categories", async (req, res, next) => {
  try {
    const { courseId, title, description, color, order, imageAssetId, emojiFallback } = req.body as {
      courseId?: string;
      title?: string;
      description?: string;
      color?: string;
      order?: number;
      imageAssetId?: string | null;
      emojiFallback?: string | null;
    };
    if (!courseId || !title) {
      res.status(400).json({ error: "courseId and title are required" });
      return;
    }
    const created = await createCategory({
      id: randomUUID(),
      courseId,
      title,
      description: description ?? "",
      color: color ?? "#5BA8F5",
      order: typeof order === "number" ? order : 1,
      imageAssetId: imageAssetId ?? null,
      emojiFallback: emojiFallback ?? null
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

app.patch("/admin/categories/:id", async (req, res, next) => {
  try {
    const updated = await updateCategory(req.params.id, req.body as {
      title?: string;
      description?: string;
      color?: string;
      order?: number;
      imageAssetId?: string | null;
      emojiFallback?: string | null;
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

app.delete("/admin/categories/:id", async (req, res, next) => {
  try {
    await deleteCategory(req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/admin/modules", async (req, res, next) => {
  try {
    const { categoryId, title, description, color, order, ageTierIds } = req.body as {
      categoryId: string;
      title: string;
      description?: string;
      color?: string;
      order?: number;
      ageTierIds?: string[];
    };

    if (!categoryId || !title) {
      res.status(400).json({ error: "categoryId and title are required" });
      return;
    }

    const created = await createModule({
      id: randomUUID(),
      categoryId,
      title,
      description: description ?? "",
      color: color ?? "#FFC94A",
      order: typeof order === "number" ? order : 1,
      ageTierIds: Array.isArray(ageTierIds) ? ageTierIds : []
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

app.patch("/admin/modules/:id", async (req, res, next) => {
  try {
    const { title, description, color, order, ageTierIds } = req.body as {
      title?: string;
      description?: string;
      color?: string;
      order?: number;
      ageTierIds?: string[];
    };

    const updated = await updateModule(req.params.id, {
      title,
      description,
      color,
      order,
      ageTierIds
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

app.delete("/admin/modules/:id", async (req, res, next) => {
  try {
    await deleteModule(req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/admin/activities", async (req, res, next) => {
  try {
    const { moduleId, type, title, description, color, order, content } = req.body as {
      moduleId: string;
      type?: string;
      title?: string;
      description?: string;
      color?: string;
      order?: number;
      content?: unknown;
    };

    if (!moduleId) {
      res.status(400).json({ error: "moduleId is required" });
      return;
    }

    const created = await createActivity({
      id: randomUUID(),
      moduleId,
      type: type ?? "see-hear-sequence",
      title: title ?? "New Activity",
      description: description ?? "",
      color: color ?? "#FF8A65",
      order: typeof order === "number" ? order : 1,
      content: content ?? { prompt: "", choices: [] }
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

app.delete("/admin/activities/:id", async (req, res, next) => {
  try {
    await deleteActivity(req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.patch("/admin/activities/:id", async (req, res, next) => {
  try {
    const { title, description, color, content } = req.body as {
      title?: string;
      description?: string;
      color?: string;
      content?: unknown;
    };

    const activity = await prisma.activity.update({
      where: { id: req.params.id },
      data: {
        ...(title ? { title } : {}),
        ...(description ? { description } : {}),
        ...(color ? { color } : {}),
        ...(content ? { contentJson: JSON.stringify(content) } : {})
      }
    });

    res.json(activity);
  } catch (error) {
    next(error);
  }
});

function textToAudioId(text: string): string {
  const letterMatch = text.match(/^[A-Z]$/);
  if (letterMatch) {
    return `letter-${text.toLowerCase()}`;
  }
  return text
    .replace(/['"!?,.\u{1F300}-\u{1F9FF}]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

app.post("/admin/audio/generate", async (req, res, next) => {
  try {
    const { text, voiceId, force } = req.body as { text?: string; voiceId?: string; force?: boolean };
    if (!text?.trim()) {
      res.status(400).json({ error: "text is required" });
      return;
    }

    const normalized = text.trim();
    const audioId = textToAudioId(normalized);
    mkdirSync(audioDir, { recursive: true });
    const outPath = path.join(audioDir, `${audioId}.mp3`);

    if (existsSync(outPath) && !force) {
      res.json({ audioId, path: `/audio/${audioId}.mp3`, alreadyExisted: true });
      return;
    }

    if (!process.env.ELEVENLABS_API_KEY) {
      res.status(400).json({
        error: "Missing ELEVENLABS_API_KEY on server. Add ELEVENLABS_API_KEY to production-app/.env and restart the API."
      });
      return;
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId ?? VOICE_ID}`, {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify({
        text: normalized,
        model_id: MODEL_ID,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.8,
          speed: 0.85
        }
      })
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      res.status(500).json({ error: `ElevenLabs ${response.status}: ${body}` });
      return;
    }

    const audioBuffer = await response.arrayBuffer();
    writeFileSync(outPath, Buffer.from(audioBuffer));
    res.json({ audioId, path: `/audio/${audioId}.mp3`, alreadyExisted: false });
  } catch (error) {
    next(error);
  }
});

app.post("/admin/publish", async (_req, res, next) => {
  try {
    res.json(await publishSnapshot());
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ error: error instanceof Error ? error.message : "Unknown server error" });
});

app.listen(port, () => {
  console.log(`Kidz Learn API running on http://127.0.0.1:${port}`);
});
