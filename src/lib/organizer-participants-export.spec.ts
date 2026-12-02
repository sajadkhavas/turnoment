import { csvCell, participantsCsv } from "./organizer-participants-export";
function check(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}
for (const value of ["=HYPERLINK(1)", "+12", "-2", "@SUM(A1)", " \t=1+1", "\n@SUM(A1)"]) {
  check(csvCell(value).startsWith("\"'"), "Spreadsheet formula was not neutralized");
}
check(csvCell('a,"b"\nc') === '"a,""b""\nc"', "CSV escaping failed");
const data = participantsCsv([
  { name: "بازیکن", teamName: "", status: "confirmed", checkedIn: true },
]);
check(data.startsWith("\ufeff"), "Persian Excel BOM missing");
check(data.includes('"قطعی","حاضر"'), "Official registration/check-in status missing");
check(!data.includes("userId"), "Export should not include private account identifiers");
console.log("Organizer participant export escaping and formula protection passed.");

