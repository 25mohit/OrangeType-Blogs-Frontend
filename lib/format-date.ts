export function formatPublishedDate(dateInput: string) {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    // Keep server-rendered and browser-rendered dates on the same calendar day.
    // Without this, the same UTC timestamp can appear as Apr 6 on the server
    // and Apr 7 in an India-based browser.
    timeZone: "Asia/Kolkata"
  });
}

export function formatPublishedDateTime(dateInput: string) {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata"
  });
}
