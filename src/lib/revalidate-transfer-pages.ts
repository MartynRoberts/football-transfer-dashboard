import { revalidatePath } from "next/cache";

export function revalidateTransferPages() {
  revalidatePath("/");
  revalidatePath("/leagues");
  revalidatePath("/clubs");
  revalidatePath("/players/[slug]", "page");
  revalidatePath("/clubs/[slug]", "page");
  revalidatePath("/leagues/[slug]", "page");
}
