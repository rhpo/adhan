import { duaas } from "./data/duaas";
import { prayers } from "./data/prayers";
import { tips } from "./data/tips";
import { MemoryPicker } from "./utils/memoryPicker";

export type SectionName = "home" | "duaa" | "tips";

export interface CycleStep {
  section: SectionName;
  index: number;
}

type PhaseBuilder = () => CycleStep[];

const MAX_HISTORY = 60;

/**
 * Home scenario:
 * - index 0: Summary screen (all 5 prayers in 5 rows)
 * - index 1..5: Individual prayer screens (Fajr + Sunrise, Duhr, Asr, Maghrib, Isha)
 */
function buildHomeSteps(): CycleStep[] {
  const totalScreens = 1 + prayers.length;
  return Array.from({ length: totalScreens }, (_, index) => ({
    section: "home" as const,
    index,
  }));
}

/**
 * Creates a scalable scenario cycler:
 * Home (Summary + 5 prayers) -> 2 random Duaas -> Home -> 2 random Tips -> repeat.
 */
export function createScenarioCycler(
  duaaSampleSize = 2,
  tipSampleSize = 2,
) {
  const duaaPicker = new MemoryPicker(duaas.length);
  const tipPicker = new MemoryPicker(tips.length);

  const scenario: PhaseBuilder[] = [
    buildHomeSteps,
    () =>
      duaaPicker.pick(duaaSampleSize).map((index) => ({
        section: "duaa" as const,
        index,
      })),
    buildHomeSteps,
    () =>
      tipPicker.pick(tipSampleSize).map((index) => ({
        section: "tips" as const,
        index,
      })),
  ];

  let phaseIndex = 0;
  let history: CycleStep[] = scenario[phaseIndex]();
  let cursor = 0;

  function current(): CycleStep {
    return history[cursor];
  }

  function cycle(): CycleStep {
    if (cursor + 1 < history.length) {
      cursor += 1;
      return current();
    }

    phaseIndex = (phaseIndex + 1) % scenario.length;
    history.push(...scenario[phaseIndex]());
    cursor += 1;

    if (history.length > MAX_HISTORY) {
      const overflow = history.length - MAX_HISTORY;
      history = history.slice(overflow);
      cursor = Math.max(0, cursor - overflow);
    }

    return current();
  }

  function prev(): CycleStep {
    if (cursor > 0) {
      cursor -= 1;
      return current();
    }

    phaseIndex = (phaseIndex - 1 + scenario.length) % scenario.length;
    const prevSteps = scenario[phaseIndex]();
    history = [...prevSteps, ...history].slice(0, MAX_HISTORY);
    cursor = Math.max(0, prevSteps.length - 1);
    return current();
  }

  return { current, cycle, prev };
}
