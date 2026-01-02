export function toCsv(sections: Array<{ title: string; rows: Array<Record<string, unknown>> }>): string {
  const lines: string[] = [];

  for (const section of sections) {
    lines.push(`# ${section.title}`);

    if (!section.rows || section.rows.length === 0) {
      lines.push("(no data)");
      lines.push("");
      continue;
    }

    const headers = Object.keys(section.rows[0]);
    lines.push(headers.join(","));

    for (const row of section.rows) {
      const line = headers
        .map((h) => {
          const v = (row as Record<string, unknown>)[h];
          const str = v === null || v === undefined ? "" : String(v);
          // Escape double quotes; quote if contains comma, quote, newline
          const escaped = str.replace(/"/g, '""');
          return /[\n\r,"]/g.test(escaped) ? `"${escaped}"` : escaped;
        })
        .join(",");
      lines.push(line);
    }

    lines.push("");
  }

  return lines.join("\n");
}

export function downloadTextFile(content: string, filename: string, mime = "text/plain;charset=utf-8;") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
