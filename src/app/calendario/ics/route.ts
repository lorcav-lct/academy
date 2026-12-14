import { NextResponse, type NextRequest } from "next/server";
import { getCalendar, type CalendarEvent } from "@/lib/constants/calendar";
import { EDITION, getCohort } from "@/lib/constants/edition";
import { getCatalog } from "@/lib/catalog/server";

/** All-day ICS feed of an edition (?edizione=01), or one event (?evento=id). */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const cohort = getCohort(params.get("edizione") ?? "") ?? EDITION;
  let events = getCalendar(cohort.number, await getCatalog());
  const one = params.get("evento");
  if (one) events = events.filter((e) => e.id === one);
  if (events.length === 0) {
    return NextResponse.json({ error: "Evento non trovato" }, { status: 404 });
  }

  const origin = req.nextUrl.origin;
  const body = buildIcs(events, origin, `Lacertosus Academy ${cohort.label}`);
  const filename = one
    ? `lacertosus-${one}.ics`
    : `lacertosus-academy-${cohort.number}.ics`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

const compact = (isoDate: string) => isoDate.replaceAll("-", "");

function nextDay(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** RFC 5545 text escaping. */
const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");

/** RFC 5545 line folding at 75 octets (approximated on characters). */
function fold(line: string): string {
  const out: string[] = [];
  for (let i = 0; i < line.length; i += 73) out.push(line.slice(i, i + 73));
  return out.join("\r\n ");
}

function buildIcs(
  events: CalendarEvent[],
  origin: string,
  name: string,
): string {
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lacertosus Academy//Calendario//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(name)}`,
    "X-WR-TIMEZONE:Europe/Rome",
  ];
  for (const e of events) {
    const details = [
      e.subtitle,
      e.schedule?.length ? `Orari: ${e.schedule.join(", ")}` : "",
      e.provisional ? "Date provvisorie." : "",
      `${origin}${e.href}`,
    ].filter(Boolean);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@academy.lacertosus.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.start)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(e.end))}`,
      `SUMMARY:${esc(`${e.title} — Lacertosus Academy`)}`,
      `DESCRIPTION:${esc(details.join("\n"))}`,
      ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
      `URL:${origin}${e.href}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
