export async function notifyTransferUpdate() {
  const origin = process.env.TRANSFER_REVALIDATE_ORIGIN;
  const secret = process.env.TRANSFER_REVALIDATE_SECRET;
  if (!origin && !secret) {
    console.warn(
      "Transfer cache refresh skipped. Set TRANSFER_REVALIDATE_ORIGIN and TRANSFER_REVALIDATE_SECRET to enable it.",
    );
    return;
  }
  if (!origin || !secret) {
    throw new Error(
      "Set both TRANSFER_REVALIDATE_ORIGIN and TRANSFER_REVALIDATE_SECRET.",
    );
  }

  const url = new URL("/api/revalidate/transfers", origin);
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1"].includes(url.hostname)
  ) {
    throw new Error("Transfer cache refresh requires HTTPS outside localhost.");
  }
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}` },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 204) {
    throw new Error(
      `Transfer data saved but cache refresh failed (HTTP ${response.status}).`,
    );
  }
}
