export function csvCell(value: string): string {
  // Neutralize spreadsheet formulas even when preceded by whitespace or a control character.
  // eslint-disable-next-line no-control-regex -- Control prefixes must not bypass CSV formula protection.
  const safe = /^[\s\u0000-\u001f]*[=+@-]/u.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
export function participantsCsv(
  rows: { name: string; teamName: string; status: string; checkedIn: boolean }[],
): string {
  return (
    "\ufeff" +
    [
      ["بازیکن", "تیم", "ثبت‌نام", "حضور"],
      ...rows.map((p) => [
        p.name,
        p.teamName,
        p.status === "confirmed" ? "قطعی" : "لغوشده",
        p.checkedIn ? "حاضر" : "ثبت نشده",
      ]),
    ]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n")
  );
}

