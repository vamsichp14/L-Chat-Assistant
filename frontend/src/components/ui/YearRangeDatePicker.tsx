import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface YearRangeDatePickerProps {
  id: string;
  value: string;        // YYYY-MM-DD or empty
  min?: string;         // YYYY-MM-DD
  max?: string;         // YYYY-MM-DD
  disabled?: boolean;
  onChange: (value: string) => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const MONTHS_FULL = ['January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

const formatDate = (y: number, m: number, d: number) =>
  y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');

// ── Component ──────────────────────────────────────────────────────────────────

export function YearRangeDatePicker({ id, value, min, max, disabled, onChange }: YearRangeDatePickerProps) {
  const [open, setOpen] = useState(false);
  // Step: 'year' | 'month' | 'day'
  const [step, setStep] = useState<'year' | 'month' | 'day'>('year');
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(0); // 0-11
  const [yearPageStart, setYearPageStart] = useState(() => {
    const y = new Date().getFullYear();
    return y - (y % 12);
  });

  const today = new Date();
  const currentYear = today.getFullYear();
  const maxYear = 2099;
  const minYear = min ? Number(min.slice(0, 4)) : 1970;

  // Parse display value -> full readable format e.g. '2024, April 15'
  const displayText = value
    ? (() => {
        const d = new Date(value + 'T00:00:00');
        if (isNaN(d.getTime())) return '';
        const day = String(d.getDate());
        const month = MONTHS_FULL[d.getMonth()];
        return d.getFullYear() + ', ' + month + ' ' + day;
      })()
    : '';

  const isBeforeMin = (y: number, m: number, d: number) => {
    if (!min) return false;
    return formatDate(y, m, d) < min;
  };
  const isAfterMax = (y: number, m: number, d: number) => {
    if (!max) return false;
    return formatDate(y, m, d) > max;
  };

  // Reset to year step when opening
  useEffect(() => {
    if (open) {
      if (value) {
        const d = new Date(value + 'T00:00:00');
        if (!isNaN(d.getTime())) {
          setSelectedYear(d.getFullYear());
          setSelectedMonth(d.getMonth());
        }
      }
      setStep('year');
    }
  }, [open, value]);

  const handleYearSelect = (y: number) => { setSelectedYear(y); setStep('month'); };
  const handleMonthSelect = (m: number) => { setSelectedMonth(m); setStep('day'); };
  const handleDaySelect = (dateStr: string) => { onChange(dateStr); setOpen(false); };

  // Year page: 12 years per page
  const yearPageEnd = yearPageStart + 11;
  const years = Array.from({ length: 12 }, (_, i) => yearPageStart + i);

  // Day grid
  const days = daysInMonth(selectedYear, selectedMonth);
  const startDow = new Date(selectedYear, selectedMonth, 1).getDay();

  // Styles matching spec: dark pill for active (#111827), light gray hover (#F3F4F6)
  const activeClass = 'bg-[#111827] text-white hover:bg-[#1f2937]';
  const hoverClass = 'hover:bg-[#F3F4F6] dark:hover:bg-gray-800';
  const mutedClass = 'text-muted-foreground/30 cursor-not-allowed';

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'h-10 w-full justify-between bg-background px-3 font-normal rounded-lg border-[#E5E7EB]',
            !value && 'text-muted-foreground'
          )}
        >
          <span className={cn(value ? 'text-foreground' : '')}>{displayText || 'Select date'}</span>
          <CalendarDays className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-[260px] rounded-xl border-[#E5E7EB] bg-white p-0 shadow-lg dark:bg-gray-950"
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-[#E5E7EB] dark:border-gray-800">
          <button
            type="button"
            disabled={step === 'year' ? yearPageStart <= minYear - 12 : false}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md text-sm transition-colors',
              (step === 'year' && yearPageStart <= minYear)
                ? 'text-muted-foreground/30 cursor-not-allowed'
                : hoverClass
            )}
            onClick={() => {
              if (step === 'year') setYearPageStart(yearPageStart - 12);
              else if (step === 'month') { setSelectedYear(selectedYear - 1); }
              else {
                if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(selectedYear - 1); }
                else setSelectedMonth(selectedMonth - 1);
              }
            }}
          >
            &#8249;
          </button>

          <button
            type="button"
            className={cn('text-xs font-semibold text-[#111827] dark:text-white', hoverClass, 'rounded-md px-1 py-0.5')}
            onClick={() => {
              if (step === 'day') setStep('month');
              else if (step === 'month') setStep('year');
            }}
          >
            {step === 'year'
              ? yearPageStart + ' \u2013 ' + yearPageEnd
              : step === 'month'
              ? String(selectedYear)
              : MONTHS_FULL[selectedMonth] + ' ' + selectedYear
            }
          </button>

          <button
            type="button"
            disabled={step === 'year' ? yearPageEnd >= maxYear : false}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md text-sm transition-colors',
              (step === 'year' && yearPageEnd >= maxYear)
                ? 'text-muted-foreground/30 cursor-not-allowed'
                : hoverClass
            )}
            onClick={() => {
              if (step === 'year') setYearPageStart(yearPageStart + 12);
              else if (step === 'month') { setSelectedYear(selectedYear + 1); }
              else {
                if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(selectedYear + 1); }
                else setSelectedMonth(selectedMonth + 1);
              }
            }}
          >
            &#8250;
          </button>
        </div>

        {/* ── Body ── */}
        <div className="p-3">
          {step === 'year' && (
            <div className="grid grid-cols-3 gap-1.5">
              {years.map((y) => {
                const isOutOfRange = y < minYear || y > maxYear;
                const isSelected = y === selectedYear;
                const isCurrent = y === currentYear;
                return (
                  <button
                    key={y}
                    type="button"
                    disabled={isOutOfRange}
                    className={cn(
                      'h-8 rounded-[5px] text-xs font-medium transition-colors',
                      isSelected && activeClass,
                      !isSelected && !isOutOfRange && hoverClass + ' text-[#111827] dark:text-white',
                      isCurrent && !isSelected && 'ring-1 ring-[#111827]/20',
                      isOutOfRange && mutedClass
                    )}
                    onClick={() => {
                      if (!isOutOfRange) handleYearSelect(y);
                    }}
                  >
                    {y}
                  </button>
                );
              })}
            </div>
          )}

          {step === 'month' && (
            <div className="grid grid-cols-3 gap-1.5">
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((mon, idx) => {
                const isSelected = idx === selectedMonth;
                const lastDay = daysInMonth(selectedYear, idx);
                const outOfRange =
                  (min && formatDate(selectedYear, idx, lastDay) < min) ||
                  (max && formatDate(selectedYear, idx, 1) > max);
                const isCurrent = selectedYear === today.getFullYear() && idx === today.getMonth();
                return (
                  <button
                    key={mon}
                    type="button"
                    disabled={outOfRange}
                    className={cn(
                      'h-8 rounded-[5px] text-xs font-medium transition-colors',
                      isSelected && activeClass,
                      !isSelected && !outOfRange && hoverClass + ' text-[#111827] dark:text-white',
                      isCurrent && !isSelected && 'ring-1 ring-[#111827]/20',
                      outOfRange && mutedClass
                    )}
                    onClick={() => {
                      if (!outOfRange) handleMonthSelect(idx);
                    }}
                  >
                    {mon}
                  </button>
                );
              })}
            </div>
          )}

          {step === 'day' && (
            <>
              <div className="grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground mb-1">
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d) => (
                  <div key={d} className="py-0.5">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {Array.from({ length: startDow }, (_, i) => (
                  <div key={'empty-' + i} className="h-7" />
                ))}
                {Array.from({ length: days }, (_, i) => {
                  const day = i + 1;
                  const dateStr = formatDate(selectedYear, selectedMonth, day);
                  const isTodayDate = selectedYear === today.getFullYear() && selectedMonth === today.getMonth() && day === today.getDate();
                  const isSelectedDate = value === dateStr;
                  const outOfRange = isBeforeMin(selectedYear, selectedMonth, day) || isAfterMax(selectedYear, selectedMonth, day);
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={outOfRange}
                      className={cn(
                        'h-7 w-7 rounded-[5px] text-xs font-medium transition-colors',
                        isSelectedDate && activeClass,
                        !isSelectedDate && !outOfRange && hoverClass + ' text-[#111827] dark:text-white',
                        isTodayDate && !isSelectedDate && 'ring-1 ring-[#111827]/20',
                        outOfRange && mutedClass
                      )}
                      onClick={() => {
                        if (!outOfRange) handleDaySelect(dateStr);
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
