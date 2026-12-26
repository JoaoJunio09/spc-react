export const LITURGICAL_YEARS = ['A', 'B', 'C'] as const;

export type LiturgicalYear = typeof LITURGICAL_YEARS[number];

export function getCurrentLiturgicalYear(today = new Date()): LiturgicalYear {
  const year = today.getFullYear();
  const firstAdventSunday = new Date(year, 10, 27);
  firstAdventSunday.setDate(27 + (7 - firstAdventSunday.getDay()) % 7);
  const liturgicalYearEndsIn = year + (today >= firstAdventSunday ? 1 : 0);
  return (['C', 'A', 'B'] as const)[liturgicalYearEndsIn % 3];
}

export function formatLiturgicalCalendar(title: string, year: LiturgicalYear) {
  return `${title} - Ano ${year}`;
}
