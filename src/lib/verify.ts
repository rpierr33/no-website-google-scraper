/**
 * Website verification — check if a URL actually resolves to a live site
 */
export async function verifyWebsite(
  url: string
): Promise<"live" | "dead" | "error"> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    clearTimeout(timeout);

    if (response.ok || response.status === 403) {
      // 403 = site exists but blocks bots
      return "live";
    }

    return "dead";
  } catch {
    return "dead";
  }
}

/**
 * Check if a company truly has no website by verifying any associated URL
 */
export async function verifyNoWebsite(
  website: string | null | undefined
): Promise<{ websiteStatus: string; checkedAt: Date }> {
  const now = new Date();

  if (!website) {
    return { websiteStatus: "no_website", checkedAt: now };
  }

  // Normalize the URL
  let url = website.trim();
  if (!url.startsWith("http")) {
    url = `https://${url}`;
  }

  const status = await verifyWebsite(url);

  return {
    websiteStatus: status === "live" ? "live" : "dead",
    checkedAt: now,
  };
}
