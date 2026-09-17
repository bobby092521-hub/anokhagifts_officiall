import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/authorize";
import { PERMISSIONS } from "@/lib/auth/types";
import { archiveBannerAction, updateBannerAction } from "@/app/actions/admin/content";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { prisma } from "@/lib/db/prisma";

function toLocalInput(d: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type Props = { params: Promise<{ id: string }> };

export default async function EditBannerPage({ params }: Props) {
  await requirePermission(PERMISSIONS.CONTENT_BANNER_MANAGE);
  const { id } = await params;
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) notFound();

  return (
    <ContentEditorForm
      kind="banner"
      title={`Edit · ${banner.title}`}
      action={updateBannerAction}
      archiveAction={archiveBannerAction}
      initial={{
        id: banner.id,
        title: banner.title,
        subtitle: banner.subtitle,
        desktopImageUrl: banner.desktopImageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        ctaLabel: banner.ctaLabel,
        ctaUrl: banner.ctaUrl,
        status: banner.status,
        sortOrder: banner.sortOrder,
        startsAt: toLocalInput(banner.startsAt),
        endsAt: toLocalInput(banner.endsAt),
      }}
    />
  );
}
