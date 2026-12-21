import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, appendFile } from "fs/promises";
import path from "path";
import {
  AGE_BANDS,
  FOCUS_TRACKS,
  CLASS_FORMATS,
  TIME_WINDOWS,
  CONTACT_CHANNELS,
  isValidContact,
} from "@/lib/trialBooking";

export const runtime = "nodejs";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body. Please check the form and try again." },
      { status: 400 }
    );
  }

  const ageBand = typeof payload?.ageBand === "string" ? payload.ageBand.trim() : "";
  const track = typeof payload?.track === "string" ? payload.track.trim() : "";
  const classFormat = typeof payload?.classFormat === "string" ? payload.classFormat.trim() : "";
  const parentName = typeof payload?.parentName === "string" ? payload.parentName.trim() : "";
  const contactChannel =
    typeof payload?.contactChannel === "string" ? payload.contactChannel.trim() : "Email";
  const contact = typeof payload?.contact === "string" ? payload.contact.trim() : "";
  const timeWindow = typeof payload?.timeWindow === "string" ? payload.timeWindow.trim() : "";
  const timeZone = typeof payload?.timeZone === "string" ? payload.timeZone.trim().slice(0, 80) : "";

  if (!AGE_BANDS.includes(ageBand)) {
    return NextResponse.json({ error: "Please select a valid age group." }, { status: 400 });
  }
  if (!FOCUS_TRACKS.includes(track)) {
    return NextResponse.json({ error: "Please select a valid focus track." }, { status: 400 });
  }
  if (!CLASS_FORMATS.includes(classFormat)) {
    return NextResponse.json({ error: "Please select a valid class format." }, { status: 400 });
  }
  if (!CONTACT_CHANNELS.includes(contactChannel)) {
    return NextResponse.json({ error: "Please choose Email or WhatsApp." }, { status: 400 });
  }
  if (!parentName || parentName.length > 120) {
    return NextResponse.json(
      { error: "Please enter a parent name (up to 120 characters)." },
      { status: 400 }
    );
  }
  if (!isValidContact(contact, contactChannel)) {
    return NextResponse.json(
      {
        error:
          contactChannel === "WhatsApp"
            ? "Please enter a valid WhatsApp number (include country code if outside India)."
            : "Please enter a valid email address.",
      },
      { status: 400 }
    );
  }
  if (!TIME_WINDOWS.includes(timeWindow)) {
    return NextResponse.json({ error: "Please select a valid time window." }, { status: 400 });
  }

  const record = {
    id: randomUUID(),
    ageBand,
    track,
    classFormat,
    parentName,
    contactChannel,
    contact,
    timeWindow,
    timeZone: timeZone || "Not detected",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  const upstreamUrl = process.env.TRIAL_BOOKINGS_API_URL;
  if (upstreamUrl) {
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
        cache: "no-store",
      });
      if (!upstreamRes.ok) {
        throw new Error(`Upstream returned ${upstreamRes.status}`);
      }
      return NextResponse.json({ id: record.id, status: "received" }, { status: 201 });
    } catch {
      return NextResponse.json(
        { error: "Couldn't save your request right now. Please try again in a moment." },
        { status: 502 }
      );
    }
  }

  try {
    const dataDir = path.join(process.cwd(), ".local-data");
    const filePath = path.join(dataDir, "trial-bookings.jsonl");
    await mkdir(dataDir, { recursive: true });
    await appendFile(filePath, `${JSON.stringify(record)}\n`, "utf8");
    return NextResponse.json({ id: record.id, status: "received" }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Couldn't save your request right now. Please try again in a moment." },
      { status: 500 }
    );
  }
}
