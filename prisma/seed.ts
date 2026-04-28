import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { starterCatalog } from "@kidz-learn/shared";
import { fileURLToPath } from "node:url";

const defaultDatabaseUrl = `file:${fileURLToPath(new URL("../dev.db", import.meta.url))}`;
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? defaultDatabaseUrl });
const prisma = new PrismaClient({ adapter });

function makeUniqueId(baseId: string, seen: Set<string>, scope: string) {
  const normalized = `${scope}-${baseId}`.replace(/[^a-zA-Z0-9-_]/g, "-");
  if (!seen.has(normalized)) {
    seen.add(normalized);
    return normalized;
  }
  let suffix = 2;
  while (seen.has(`${normalized}-${suffix}`)) {
    suffix += 1;
  }
  const unique = `${normalized}-${suffix}`;
  seen.add(unique);
  return unique;
}

async function main() {
  await prisma.catalogSnapshot.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.module.deleteMany();
  await prisma.category.deleteMany();
  await prisma.course.deleteMany();
  await prisma.ageTier.deleteMany();
  await prisma.asset.deleteMany();

  for (const asset of starterCatalog.assets) {
    await prisma.asset.create({ data: asset });
  }

  for (const ageTier of starterCatalog.ageTiers) {
    await prisma.ageTier.create({ data: ageTier });
  }

  for (const course of starterCatalog.courses) {
    const seenModuleIds = new Set<string>();
    const seenActivityIds = new Set<string>();
    await prisma.course.create({
      data: {
        id: course.id,
        title: course.title,
        description: course.description,
        status: course.status,
        version: course.version,
        categories: {
          create: course.categories.map((category) => ({
            id: category.id,
            title: category.title,
            description: category.description,
            color: category.color,
            imageAssetId: category.imageAssetId,
            emojiFallback: category.emojiFallback,
            order: category.order,
            modules: {
              create: category.modules.map((module) => ({
                id: makeUniqueId(module.id, seenModuleIds, category.id),
                title: module.title,
                description: module.description,
                color: module.color,
                ageTierIdsJson: module.ageTierIds ? JSON.stringify(module.ageTierIds) : undefined,
                imageAssetId: module.imageAssetId,
                emojiFallback: module.emojiFallback,
                order: module.order,
                activities: {
                  create: module.activities.map((activity) => ({
                    id: makeUniqueId(activity.id, seenActivityIds, module.id),
                    type: activity.type,
                    title: activity.title,
                    description: activity.description,
                    color: activity.color,
                    imageAssetId: activity.imageAssetId,
                    emojiFallback: activity.emojiFallback,
                    order: activity.order,
                    contentJson: JSON.stringify(activity.content)
                  }))
                }
              }))
            }
          }))
        }
      }
    });
  }

  await prisma.catalogSnapshot.create({
    data: {
      id: starterCatalog.id,
      version: starterCatalog.version,
      publishedAt: new Date(starterCatalog.publishedAt),
      snapshotJson: JSON.stringify(starterCatalog)
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
