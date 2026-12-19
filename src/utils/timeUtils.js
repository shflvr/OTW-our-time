// "09.00 - 10.30" <-> { start: "09:00", end: "10:30" }

export function formatTimeRange(start, end) {
  return start && end
    ? `${start.replace(":", ".")} - ${end.replace(":", ".")}`
    : "Belum ditentukan";
}

export function parseTimeRange(time) {
  const parts = time && time.includes(" - ") ? time.split(" - ") : [];
  if (parts.length === 2) {
    return {
      start: parts[0].trim().replace(".", ":"),
      end: parts[1].trim().replace(".", ":"),
    };
  }
  return { start: "", end: "" };
}

export function isInvalidRange(start, end) {
  return Boolean(start && end && end <= start);
}
