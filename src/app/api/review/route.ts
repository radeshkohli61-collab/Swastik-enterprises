import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return NextResponse.json(
      { error: "Missing GOOGLE_PLACES_API_KEY or GOOGLE_PLACE_ID" },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?fields=displayName,rating,userRatingCount,reviews,googleMapsUri&key=${apiKey}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        next: { revalidate: 3600 }, // Auto-refreshes from Google every 1 hour
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: "Failed to fetch Google reviews", details: errorData },
        { status: response.status },
      );
    }

    const data = await response.json();
    return NextResponse.json({
      rating: data.rating || 4.9,
      totalReviews: data.userRatingCount || 0,
      mapsUrl: data.googleMapsUri || "https://maps.google.com",
      reviews: data.reviews || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Server error fetching reviews" },
      { status: 500 },
    );
  }
}
