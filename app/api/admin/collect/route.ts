import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mergeAndSaveHistoricalRecords } from "@/lib/storage/historical-store";
import type { IntellizenceFundraisingApiResponse } from "@/lib/types/funding";

const INTELLIZENCE_FUNDRAISING_ENDPOINT =
  "https://connect.intellizence.com/api/dataset/fundraising";

function timingSafeSecretMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

/**
 * Manually triggerable administrator endpoint to fetch and persist historical
 * Intellizence fundraising records without duplicate entries.
 */
export async function POST(request: Request) {
  const adminSecret = process.env.ADMIN_COLLECTION_SECRET?.trim();
  if (!adminSecret) {
    return NextResponse.json(
      {
        error:
          "Admin collection endpoint is disabled: ADMIN_COLLECTION_SECRET is not configured.",
      },
      { status: 503 },
    );
  }

  const providedSecret = request.headers.get("x-admin-secret")?.trim() || "";
  if (!providedSecret || !timingSafeSecretMatch(providedSecret, adminSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.INTELLIZENCE_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "INTELLIZENCE_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(INTELLIZENCE_FUNDRAISING_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        dateType: "ANNOUNCED",
        limit: 100,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Intellizence API returned HTTP ${response.status}.` },
        { status: 502 },
      );
    }

    const payload =
      (await response.json()) as IntellizenceFundraisingApiResponse;

    if (payload.code !== 200 || !Array.isArray(payload.dataset)) {
      return NextResponse.json(
        {
          error:
            payload.message?.trim() ||
            "Intellizence API returned an unexpected response.",
        },
        { status: 502 },
      );
    }

    const result = await mergeAndSaveHistoricalRecords(
      payload.dataset,
      new Date().toISOString(),
    );

    return NextResponse.json({
      ok: true,
      fetchedCount: payload.dataset.length,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to collect historical fundraising records." },
      { status: 500 },
    );
  }
}
