import type { CommunityOrParish } from "../../enums/CommunityOrParish";
import type { LiturgicalYear } from "../liturgicalCalendar/liturgicalYear";

export interface ParamsMassAPI {
	communityOrParish?: CommunityOrParish,
	liturgicalCalendarId?: number,
	yearLiturgicalCalendar?: LiturgicalYear,
	occurredUntil?: string,
}
