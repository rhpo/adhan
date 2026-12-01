import {
  ADHAN_SETTINGS,
  calculateAdhan,
  formatAdhan,
  formatAdhanTime,
  type AdhanSettings,
} from "../utils/adhan";

export const IQAMA_OFFSET_MINUTES = 20;

export interface PrayerTime {
  id: string;
  name: string;
  time: string;
  iqama: string;
  extra?: {
    label: string;
    time: string;
  };
}

function addMinutes(time: Date | null, minutes: number): Date | null {
  if (!(time instanceof Date) || Number.isNaN(time.getTime())) return null;
  return new Date(time.getTime() + minutes * 60000);
}

export const IQAMA_OFFSETS = {
  fajr: +20,
  duhr: +15,
  asr: +10,
  maghrib: +5,
  isha: +15,
}

export function getPrayers(
  date: Date = new Date(),
  settings: AdhanSettings = ADHAN_SETTINGS,
  iqamaOffsetMinutes: number = IQAMA_OFFSET_MINUTES,
): PrayerTime[] {
  const times = calculateAdhan({ ...settings, date });
  const formatted = formatAdhan(times, settings.timezoneOffset);

  return [
    {
      id: "fajr",
      name: "الفجر",
      time: formatted.fajr,
      iqama: formatAdhanTime(
        addMinutes(times.fajr, IQAMA_OFFSETS.fajr),
        settings.timezoneOffset,
      ),
      extra: {
        label: "الشروق",
        time: formatted.sunrise,
      },
    },
    {
      id: "duhr",
      name: "الظهر",
      time: formatted.dhuhr,
      iqama: formatAdhanTime(
        addMinutes(times.dhuhr, IQAMA_OFFSETS.duhr),
        settings.timezoneOffset,
      ),
    },
    {
      id: "asr",
      name: "العصر",
      time: formatted.asr,
      iqama: formatAdhanTime(
        addMinutes(times.asr, IQAMA_OFFSETS.asr),
        settings.timezoneOffset,
      ),
    },
    {
      id: "maghrib",
      name: "المغرب",
      time: formatted.maghrib,
      iqama: formatAdhanTime(
        addMinutes(times.maghrib, IQAMA_OFFSETS.maghrib),
        settings.timezoneOffset,
      ),
    },
    {
      id: "isha",
      name: "العشاء",
      time: formatted.isha,
      iqama: formatAdhanTime(
        addMinutes(times.isha, IQAMA_OFFSETS.isha),
        settings.timezoneOffset,
      ),
    },
  ];
}

export const prayers: PrayerTime[] = getPrayers();
