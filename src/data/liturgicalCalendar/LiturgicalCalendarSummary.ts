import type { LiturgicalYear } from './liturgicalYear';

export interface LiturgicalCalendarSummary {
	id: number,
	title: string,
	date: string,
	yearLiturgicalCalendar: LiturgicalYear
}
