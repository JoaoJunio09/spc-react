import type { CommunityOrParish } from "../../enums/CommunityOrParish"

export interface AuthenticatedUser {
	username: string,
	fullName: string,
	communityOrParish?: CommunityOrParish,
	roles: string[],
	authenticated: boolean
}