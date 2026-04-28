import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { assertCatalogSnapshot, starterCatalog, type AssetKind, type CatalogSnapshot } from "@kidz-learn/shared";
import { fileURLToPath } from "node:url";

const defaultDatabaseUrl = `file:${fileURLToPath(new URL("../../../dev.db", import.meta.url))}`;
const databaseUrl = !process.env.DATABASE_URL || process.env.DATABASE_URL === "file:./dev.db"
  ? defaultDatabaseUrl
  : process.env.DATABASE_URL;
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });

export const prisma = new PrismaClient({ adapter });

export async function getPublishedCatalog(): Promise<CatalogSnapshot> {
  const snapshot = await prisma.catalogSnapshot.findFirst({
    orderBy: { version: "desc" }
  });

  if (!snapshot) {
    return starterCatalog;
  }

  return assertCatalogSnapshot(JSON.parse(snapshot.snapshotJson) as CatalogSnapshot);
}

export async function buildSnapshotFromDatabase(): Promise<CatalogSnapshot> {
  const [courses, ageTiers, assets] = await Promise.all([
    prisma.course.findMany({
      where: { status: "published" },
      orderBy: { title: "asc" },
      include: {
        categories: {
          orderBy: { order: "asc" },
          include: {
            modules: {
              orderBy: { order: "asc" },
              include: {
                activities: {
                  orderBy: { order: "asc" }
                }
              }
            }
          }
        }
      }
    }),
    prisma.ageTier.findMany({ orderBy: { minAgeMonths: "asc" } }),
    prisma.asset.findMany({ orderBy: { label: "asc" } })
  ]);

  const latest = await prisma.catalogSnapshot.findFirst({ orderBy: { version: "desc" } });
  const version = (latest?.version ?? 0) + 1;

  return {
    id: "published-catalog",
    version,
    publishedAt: new Date().toISOString(),
    ageTiers: ageTiers.map((ageTier) => ({
      id: ageTier.id,
      label: ageTier.label,
      rangeLabel: ageTier.rangeLabel,
      description: ageTier.description,
      color: ageTier.color,
      icon: ageTier.icon ?? undefined,
      imageAssetId: ageTier.imageAssetId ?? undefined,
      parentMode: ageTier.parentMode,
      minAgeMonths: ageTier.minAgeMonths ?? undefined,
      maxAgeMonths: ageTier.maxAgeMonths ?? undefined
    })),
    assets: assets.map((asset) => ({
      id: asset.id,
      kind: asset.kind as AssetKind,
      label: asset.label,
      localPath: asset.localPath,
      remoteUrl: asset.remoteUrl ?? undefined,
      checksum: asset.checksum ?? undefined,
      version: asset.version,
      emojiFallback: asset.emojiFallback ?? undefined
    })),
    courses: courses.map((course) => ({
      id: course.id,
      title: course.title,
      description: course.description,
      status: course.status as "published",
      version: course.version,
      categories: course.categories.map((category) => ({
        id: category.id,
        title: category.title,
        description: category.description,
        color: category.color,
        imageAssetId: category.imageAssetId ?? undefined,
        emojiFallback: category.emojiFallback ?? undefined,
        order: category.order,
        modules: category.modules.map((module) => ({
          id: module.id,
          title: module.title,
          description: module.description,
          ageTierIds: module.ageTierIdsJson ? JSON.parse(module.ageTierIdsJson) as string[] : undefined,
          color: module.color,
          imageAssetId: module.imageAssetId ?? undefined,
          emojiFallback: module.emojiFallback ?? undefined,
          order: module.order,
          activities: module.activities.map((activity) => ({
            id: activity.id,
            type: activity.type as never,
            title: activity.title,
            description: activity.description,
            color: activity.color,
            imageAssetId: activity.imageAssetId ?? undefined,
            emojiFallback: activity.emojiFallback ?? undefined,
            order: activity.order,
            content: JSON.parse(activity.contentJson)
          }))
        }))
      }))
    }))
  };
}

export async function publishSnapshot() {
  const snapshot = await buildSnapshotFromDatabase();
  await prisma.catalogSnapshot.create({
    data: {
      id: `${snapshot.id}-v${snapshot.version}`,
      version: snapshot.version,
      publishedAt: new Date(snapshot.publishedAt),
      snapshotJson: JSON.stringify(snapshot)
    }
  });

  return snapshot;
}

export async function listAgeTiers() {
  return prisma.ageTier.findMany({ orderBy: { minAgeMonths: "asc" } });
}

export async function createModule(input: {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  color: string;
  order: number;
  ageTierIds: string[];
}) {
  return prisma.module.create({
    data: {
      id: input.id,
      categoryId: input.categoryId,
      title: input.title,
      description: input.description,
      color: input.color,
      order: input.order,
      ageTierIdsJson: JSON.stringify(input.ageTierIds)
    },
    include: { activities: { orderBy: { order: "asc" } } }
  });
}

export async function updateModule(
  id: string,
  input: Partial<{
    title: string;
    description: string;
    color: string;
    order: number;
    ageTierIds: string[];
  }>
) {
  const data: Record<string, unknown> = {};
  if (typeof input.title === "string") data.title = input.title;
  if (typeof input.description === "string") data.description = input.description;
  if (typeof input.color === "string") data.color = input.color;
  if (typeof input.order === "number") data.order = input.order;
  if (Array.isArray(input.ageTierIds)) data.ageTierIdsJson = JSON.stringify(input.ageTierIds);

  return prisma.module.update({
    where: { id },
    data,
    include: { activities: { orderBy: { order: "asc" } } }
  });
}

export async function deleteModule(id: string) {
  return prisma.module.delete({ where: { id } });
}

export async function createActivity(input: {
  id: string;
  moduleId: string;
  type: string;
  title: string;
  description: string;
  color: string;
  order: number;
  content: unknown;
}) {
  return prisma.activity.create({
    data: {
      id: input.id,
      moduleId: input.moduleId,
      type: input.type,
      title: input.title,
      description: input.description,
      color: input.color,
      order: input.order,
      contentJson: JSON.stringify(input.content)
    }
  });
}

export async function deleteActivity(id: string) {
  return prisma.activity.delete({ where: { id } });
}

export async function createCourse(input: {
  id: string;
  title: string;
  description: string;
  status: string;
  version: number;
}) {
  return prisma.course.create({ data: input });
}

export async function updateCourse(
  id: string,
  input: Partial<{ title: string; description: string; status: string; version: number }>
) {
  const data: Record<string, unknown> = {};
  if (typeof input.title === "string") data.title = input.title;
  if (typeof input.description === "string") data.description = input.description;
  if (typeof input.status === "string") data.status = input.status;
  if (typeof input.version === "number") data.version = input.version;
  return prisma.course.update({ where: { id }, data });
}

export async function deleteCourse(id: string) {
  return prisma.course.delete({ where: { id } });
}

export async function createCategory(input: {
  id: string;
  courseId: string;
  title: string;
  description: string;
  color: string;
  order: number;
  imageAssetId?: string | null;
  emojiFallback?: string | null;
}) {
  return prisma.category.create({ data: input });
}

export async function updateCategory(
  id: string,
  input: Partial<{
    title: string;
    description: string;
    color: string;
    order: number;
    imageAssetId: string | null;
    emojiFallback: string | null;
  }>
) {
  const data: Record<string, unknown> = {};
  if (typeof input.title === "string") data.title = input.title;
  if (typeof input.description === "string") data.description = input.description;
  if (typeof input.color === "string") data.color = input.color;
  if (typeof input.order === "number") data.order = input.order;
  if (Object.prototype.hasOwnProperty.call(input, "imageAssetId")) data.imageAssetId = input.imageAssetId;
  if (Object.prototype.hasOwnProperty.call(input, "emojiFallback")) data.emojiFallback = input.emojiFallback;
  return prisma.category.update({ where: { id }, data });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}
