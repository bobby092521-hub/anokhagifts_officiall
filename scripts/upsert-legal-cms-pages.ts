import { PrismaClient, ContentStatus } from "@prisma/client";
import {
  LEGAL_CMS_PAGES,
  loadLegalCmsPageContent,
} from "../src/content/legalCmsPages";

const prisma = new PrismaClient();

async function main() {
  const publishedAt = new Date();
  for (const page of LEGAL_CMS_PAGES) {
    const content = loadLegalCmsPageContent(page.contentFile);
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        content,
        status: ContentStatus.PUBLISHED,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        publishedAt,
      },
      create: {
        slug: page.slug,
        title: page.title,
        content,
        status: ContentStatus.PUBLISHED,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        publishedAt,
      },
    });
    console.log(`upserted ${page.slug}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
