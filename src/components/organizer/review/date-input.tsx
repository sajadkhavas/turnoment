import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isValidJalaaliDate } from "jalaali-js";
import { isoToJalaliInput, faNumber } from "@/lib/organizer-review/rules";
const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
export function JalaliDateInput({
  label,
  value,
  onChange,
  name,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  name?: string;
  required?: boolean;
}) {
  const initial =
    isoToJalaliInput(new Date().toISOString()).split(" ")[0]?.split("/").map(Number) ?? [];
  const [open, setOpen] = useState(false),
    [year, setYear] = useState(initial[0] ?? 1405),
    [month, setMonth] = useState(initial[1] ?? 9);
  function move(d: number) {
    let m = month + d,
      y = year;
    if (m === 0) {
      m = 12;
      y--;
    }
    if (m === 13) {
      m = 1;
      y++;
    }
    setMonth(m);
    setYear(y);
  }
  return (
    <div className="jalali-input">
      <label className="review-label">
        {label} · به وقت تهران
        <input
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="۱۴۰۵/۰۹/۰۱ ۱۸:۳۰"
          dir="ltr"
          required={required}
          aria-label={label}
        />
      </label>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label="انتخاب تاریخ شمسی"
        onClick={() => setOpen(!open)}
      >
        <CalendarDays />
      </Button>
      {open && (
        <div className="jalali-calendar">
          <div className="flex items-center justify-between">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="ماه قبل"
              onClick={() => move(-1)}
            >
              <ChevronRight />
            </Button>
            <strong>
              {months[month - 1]} {faNumber(year)}
            </strong>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="ماه بعد"
              onClick={() => move(1)}
            >
              <ChevronLeft />
            </Button>
          </div>
          <div className="calendar-grid">
            {Array.from({ length: 31 }, (_, i) => i + 1)
              .filter((d) => isValidJalaaliDate(year, month, d))
              .map((d) => (
                <Button
                  key={d}
                  variant="ghost"
                  type="button"
                  onClick={() => {
                    onChange(
                      `${year}/${String(month).padStart(2, "0")}/${String(d).padStart(2, "0")} ${value.split(" ")[1] || "18:00"}`,
                    );
                    setOpen(false);
                  }}
                >
                  {faNumber(d)}
                </Button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
