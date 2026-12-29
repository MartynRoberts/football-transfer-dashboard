import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateTransferPages() {
  revalidateTag("transfer-calendar", { expire: 0 });
  revalidateScheduledTransfers();
  revalidatePath("/leagues");
  revalidatePath("/clubs");
  revalidatePath("/players/[slug]", "page");
}

export function revalidateScheduledTransfers() {
  revalidatePath("/");
  revalidatePath("/clubs/[slug]", "page");
  revalidatePath("/leagues/[slug]", "page");
}

export function revalidateFeedPages(scope: string | null = "all") {
  if (scope === "metrics" || scope === "performance") {
    revalidatePath("/players/[slug]", "page");
    revalidatePath("/clubs/[slug]", "page");
    if (scope === "performance") {
      revalidatePath("/leagues");
      revalidatePath("/leagues/[slug]", "page");
    }
    return;
  }
  revalidateTransferPages();
  revalidatePath("/players/letter/[letter]", "page");
}
