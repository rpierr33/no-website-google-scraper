import { searchGoogle, searchGooglePlaces } from "./serper";

export interface CompanyFromGoogle {
  name: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  category?: string;
  googleMapsUrl?: string;
  rating?: number;
  reviewCount?: number;
  placeId?: string;
  website?: string;
  hasWebsite: boolean;
}

function parseAddress(address: string): {
  city?: string;
  state?: string;
  zipCode?: string;
} {
  const parts = address.split(",").map((p) => p.trim());
  if (parts.length < 2) return {};

  const lastPart = parts[parts.length - 1];
  const stateZip = lastPart.match(/([A-Z]{2})\s*(\d{5})?/);

  return {
    city: parts.length >= 2 ? parts[parts.length - 2] : undefined,
    state: stateZip?.[1],
    zipCode: stateZip?.[2],
  };
}

function buildGoogleMapsUrl(name: string, address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    name + " " + address
  )}`;
}

export async function findCompaniesWithoutWebsites(
  businessType: string,
  location: string,
  limit = 20
): Promise<CompanyFromGoogle[]> {
  const companies: CompanyFromGoogle[] = [];
  const seen = new Set<string>();

  // Strategy 1: Serper Places API (Google Maps data) — best source
  // Run multiple query variations to get more results
  const placesQueries = [
    `${businessType} in ${location}`,
    `${businessType} near ${location}`,
    `local ${businessType} ${location}`,
  ];

  for (const placesQuery of placesQueries) {
    if (companies.length >= limit) break;

    try {
      const places = await searchGooglePlaces(placesQuery);

      for (const place of places) {
        if (companies.length >= limit) break;
        const key = place.title.toLowerCase().trim();
        if (seen.has(key)) continue;
        seen.add(key);

        // Only include companies WITHOUT a website
        if (place.website) continue;

        const parsed = parseAddress(place.address);
        companies.push({
          name: place.title,
          phone: place.phone,
          address: place.address,
          city: parsed.city,
          state: parsed.state,
          zipCode: parsed.zipCode,
          category: place.category,
          googleMapsUrl: buildGoogleMapsUrl(place.title, place.address),
          rating: place.rating,
          reviewCount: place.ratingCount,
          placeId: place.cid,
          hasWebsite: false,
        });
      }
    } catch (err) {
      console.error("Places search failed:", err);
    }
  }

  // Strategy 2: Regular Google search for directory-listed businesses
  if (companies.length < limit) {
    const queries = [
      `"${businessType}" "${location}" phone address`,
      `${businessType} ${location} site:yellowpages.com`,
      `${businessType} ${location} site:yelp.com`,
      `${businessType} ${location} site:bbb.org`,
      `${businessType} ${location} site:manta.com`,
    ];

    for (const query of queries) {
      if (companies.length >= limit) break;
      try {
        const results = await searchGoogle(query, 10);

        for (const result of results) {
          if (companies.length >= limit) break;

          const company = extractCompanyFromListing(
            result.title,
            result.snippet,
            location
          );
          if (!company) continue;

          const key = company.name.toLowerCase().trim();
          if (seen.has(key)) continue;
          seen.add(key);

          companies.push({ ...company, hasWebsite: false });
        }
      } catch (err) {
        console.error("Search query failed:", err);
      }
    }
  }

  return companies;
}

function extractCompanyFromListing(
  title: string,
  snippet: string,
  location: string
): (Partial<CompanyFromGoogle> & { name: string }) | null {
  const cleanTitle = title
    .replace(
      /\s*[-|]\s*(Yelp|Yellow ?Pages|BBB|MapQuest|Manta|Angi|Thumbtack|Better Business Bureau).*$/i,
      ""
    )
    .replace(/\s*\(.*?\)\s*$/, "")
    .trim();

  if (!cleanTitle || cleanTitle.length < 3) return null;

  const phoneMatch = snippet.match(
    /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/
  );
  const phone = phoneMatch ? phoneMatch[0] : undefined;

  const addressMatch = snippet.match(
    /(\d+\s+[\w\s]+(?:St|Ave|Blvd|Rd|Dr|Ln|Way|Ct|Pl|Pkwy|Hwy)\.?(?:\s*#?\s*\d+)?)/i
  );

  return {
    name: cleanTitle,
    phone,
    address: addressMatch?.[1],
    city: location.split(",")[0]?.trim(),
  };
}

export { enrichCompanyFromGoogle } from "./serper";
