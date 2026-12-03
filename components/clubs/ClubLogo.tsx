import EntityLogo from "@/components/ui/EntityLogo";
import { getClubLogoUrl } from "@/lib/images/club-logo-url";

export default function ClubLogo({
  url,
  name,
  size,
  preload = false,
}: {
  url?: string | null;
  name: string;
  size: number;
  preload?: boolean;
}) {
  if (!url) return null;

  return (
    <EntityLogo
      src={getClubLogoUrl(url)}
      alt={`${name} badge`}
      size={size}
      preload={preload}
    />
  );
}
