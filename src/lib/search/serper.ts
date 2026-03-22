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
    (item: { link: string; title: string; snippet: string }, index: number) => ({
      title: item.title || "",
      link: item.link,
      snippet: item.snippet || "",
      position: index + 1,
    })
  );
}

export async function searchGooglePlaces(
  query: string,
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
