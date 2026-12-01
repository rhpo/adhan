export const ASR_FACTOR = 1; // Maliki madhab

export interface AdhanSettings {
  latitude: number;
  longitude: number;
  timezoneOffset: number; // minutes east of UTC
}

export const ADHAN_SETTINGS: Readonly<AdhanSettings> = Object.freeze({
  latitude: 36.7538,
  longitude: 3.0588,
  timezoneOffset: 60, // Algeria: UTC+1, minutes east of UTC
});

export interface CalculateAdhanOptions extends Partial<AdhanSettings> {
  date?: Date;
}

export interface AdhanTimes {
  fajr: Date | null;
  sunrise: Date | null;
  dhuhr: Date | null;
  asr: Date | null;
  maghrib: Date | null;
  isha: Date | null;
}

export type PrayerKey = keyof AdhanTimes;
export type FormattedAdhanTimes = Record<PrayerKey, string>;

export function calculateAdhan({
  latitude = ADHAN_SETTINGS.latitude,
  longitude = ADHAN_SETTINGS.longitude,
  date = new Date(),
}: CalculateAdhanOptions = {}): AdhanTimes {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  const FAJR_ANGLE = 18;
  const ISHA_ANGLE = 17;
  const SUN_ANGLE = -0.833;

  // Use the device's local calendar date, not its UTC date.
  function julianDay(localDate: Date): number {
    let year = localDate.getFullYear();
    let month = localDate.getMonth() + 1;
    const day = localDate.getDate();

    if (month <= 2) {
      year--;
      month += 12;
    }

    const A = Math.floor(year / 100);
    const B = 2 - A + Math.floor(A / 4);

    return (
      Math.floor(365.25 * (year + 4716)) +
      Math.floor(30.6001 * (month + 1)) +
      day +
      B -
      1524.5
    );
  }

  // Solar declination and equation of time.
  function solarPosition(jd: number) {
    const T = (jd - 2451545) / 36525;

    const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
    const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);

    const C =
      Math.sin(M * DEG) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      Math.sin(2 * M * DEG) * (0.019993 - 0.000101 * T) +
      Math.sin(3 * M * DEG) * 0.000289;

    const omega = 125.04 - 1934.136 * T;
    const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DEG);

    const epsilon0 =
      23 +
      (26 +
        (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) /
        60;

    const epsilon = epsilon0 + 0.00256 * Math.cos(omega * DEG);
    const declination =
      Math.asin(Math.sin(epsilon * DEG) * Math.sin(lambda * DEG)) * RAD;

    const y = Math.tan((epsilon * DEG) / 2) ** 2;
    const equationOfTime =
      4 *
      RAD *
      (y * Math.sin(2 * L0 * DEG) -
        2 * e * Math.sin(M * DEG) +
        4 * e * y * Math.sin(M * DEG) * Math.cos(2 * L0 * DEG) -
        0.5 * y * y * Math.sin(4 * L0 * DEG) -
        1.25 * e * e * Math.sin(2 * M * DEG));

    return { declination, equationOfTime };
  }

  const jd = julianDay(date);
  const { declination, equationOfTime } = solarPosition(jd);

  // Solar transit expressed as minutes after 00:00 UTC.
  const solarNoon = 720 - 4 * longitude - equationOfTime;

  function hourAngle(altitude: number): number | null {
    const lat = latitude * DEG;
    const dec = declination * DEG;
    const alt = altitude * DEG;

    const cosH =
      (Math.sin(alt) - Math.sin(lat) * Math.sin(dec)) /
      (Math.cos(lat) * Math.cos(dec));

    if (!Number.isFinite(cosH) || cosH < -1 || cosH > 1) {
      return null;
    }

    return Math.acos(cosH) * RAD;
  }

  // Return a real UTC instant. Apply the local offset only when formatting.
  function toDate(utcMinutes: number | null): Date | null {
    if (utcMinutes === null || !Number.isFinite(utcMinutes)) return null;

    const utcMidnight = Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return new Date(utcMidnight + utcMinutes * 60000);
  }

  function solarTime(altitude: number, morning: boolean): Date | null {
    const angle = hourAngle(altitude);
    if (angle === null) return null;

    const minutes = angle * 4;
    return toDate(solarNoon + (morning ? -minutes : minutes));
  }

  function calculateAsr(): Date | null {
    const lat = latitude * DEG;
    const dec = declination * DEG;
    const altitude =
      Math.atan(1 / (ASR_FACTOR + Math.tan(Math.abs(lat - dec)))) * RAD;

    return solarTime(altitude, false);
  }

  return {
    fajr: solarTime(-FAJR_ANGLE, true),
    sunrise: solarTime(SUN_ANGLE, true),
    dhuhr: toDate(solarNoon),
    asr: calculateAsr(),
    maghrib: solarTime(SUN_ANGLE, false),
    isha: solarTime(-ISHA_ANGLE, false),
  };
}

export function formatAdhanTime(
  time: Date | null,
  timezoneOffset = ADHAN_SETTINGS.timezoneOffset,
): string {
  if (!(time instanceof Date) || Number.isNaN(time.getTime())) {
    return "--:--";
  }

  // Shift for the configured civil timezone, then format as UTC to
  // avoid depending on the browser's own timezone setting.
  const localClock = new Date(time.getTime() + timezoneOffset * 60000);
  const rounded = new Date(Math.round(localClock.getTime() / 60000) * 60000);

  return rounded.toLocaleTimeString("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatAdhan(
  times: AdhanTimes,
  timezoneOffset = ADHAN_SETTINGS.timezoneOffset,
): FormattedAdhanTimes {
  return {
    fajr: formatAdhanTime(times.fajr, timezoneOffset),
    sunrise: formatAdhanTime(times.sunrise, timezoneOffset),
    dhuhr: formatAdhanTime(times.dhuhr, timezoneOffset),
    asr: formatAdhanTime(times.asr, timezoneOffset),
    maghrib: formatAdhanTime(times.maghrib, timezoneOffset),
    isha: formatAdhanTime(times.isha, timezoneOffset),
  };
}
