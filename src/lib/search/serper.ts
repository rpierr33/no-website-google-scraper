export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

export interface SerperPlacesResult {
  title: string;
  address: string;
  phone?: string;
  rating?: number;
  ratingCount?: number;
  category?: string;
  cid?: string;
  latitude?: number;
  longitude?: number;
  website?: string;
}

export async function searchGoogle(
  query: string,
  numResults = 20
): Promise<SerperResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new Error("SERPER_API_KEY not configured");

  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num: numResults }),
  });

  if (!response.ok) {
    throw new Error(`Serper API error: ${response.status}`);
  }

  const data = await response.json();
  return (data.organic || []).map(
    (
      item: { link: string; title: string; snippet: string },
      index: number
    ) => ({
      title: item.title || "",
      link: item.link,
      snippet: item.snippet || "",
      position: index + 1,
    })
  );
}

export async function searchGooglePlaces(
  query: string
): Promise<SerperPlacesResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new Error("SERPER_API_KEY not configured");

  const response = await fetch("https://google.serper.dev/places", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query }),
  });

  if (!response.ok) {
    throw new Error(`Serper Places API error: ${response.status}`);
  }

  const data = await response.json();
  return (data.places || []).map(
    (place: {
      title: string;
      address: string;
      phone?: string;
      rating?: number;
      ratingCount?: number;
      category?: string;
      cid?: string;
      latitude?: number;
      longitude?: number;
      website?: string;
    }) => ({
      title: place.title || "",
      address: place.address || "",
      phone: place.phone,
      rating: place.rating,
      ratingCount: place.ratingCount,
      category: place.category,
      cid: place.cid,
      website: place.website,
    })
  );
}

/**
 * Enrich a company by searching Google for additional contact info
 */
export async function enrichCompanyFromGoogle(
  companyName: string,
  city?: string
): Promise<{ phone?: string; email?: string; address?: string }> {
  const location = city || "";
  const query = `"${companyName}" ${location} phone email contact`;

  try {
    const results = await searchGoogle(query, 5);
    let phone: string | undefined;
    let email: string | undefined;
    let address: string | undefined;

    for (const result of results) {
      const text = `${result.title} ${result.snippet}`;

      if (!phone) {
        const phoneMatch = text.match(
          /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/
        );
        if (phoneMatch) phone = phoneMatch[0];
      }

      if (!email) {
        const emailMatch = text.match(
          /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
        );
        if (emailMatch) {
          // Filter out obvious non-business emails
          const found = emailMatch[0].toLowerCase();
          if (
            !found.includes("example.com") &&
            !found.includes("email.com") &&
            !found.includes("sentry")
          ) {
            email = found;
          }
        }
      }

      if (!address) {
        const addrMatch = text.match(
          /(\d+\s+[\w\s]+(?:St|Ave|Blvd|Rd|Dr|Ln|Way|Ct|Pl|Pkwy|Hwy)\.?(?:\s*(?:#|Suite|Ste|Unit|Apt)?\s*\d+)?)/i
        );
        if (addrMatch) address = addrMatch[1];
      }

      if (phone && email) break;
    }

    return { phone, email, address };
  } catch {
    return {};
  }
}
