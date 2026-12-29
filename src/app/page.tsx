import HomeDashboard from "@/features/dashboard/components/HomeDashboard";
import { createPageMetadata } from "@/lib/seo/metadata";

const homeMetadata = createPageMetadata({
  title: "Football Transfer Analytics",
  description:
    "Analyse football transfers, fees, market values and club spending across Europe's top five leagues.",
  path: "/",
});

export const metadata = {
  ...homeMetadata,
  title: { absolute: "Football Transfer Analytics | TransferDashboard" },
};

export const revalidate = 86400;

export default function HomePage() {
  return <HomeDashboard />;
}
