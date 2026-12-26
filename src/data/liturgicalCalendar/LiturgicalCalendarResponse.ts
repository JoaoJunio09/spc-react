import type { LiturgicalYear } from './liturgicalYear';

export interface LiturgicalCalendarResponse {
	id: number,
	title: string,
	date: string,
	yearLiturgicalCalendar: LiturgicalYear
}
