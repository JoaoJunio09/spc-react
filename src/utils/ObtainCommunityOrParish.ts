import type { CommunityOrParish } from "../enums/CommunityOrParish";

function obtain(communityOrParish: CommunityOrParish | null | undefined): CommunityOrParish | null {
	return communityOrParish ?? null;
}

export const ObtainCommunityOrParish = {
	obtain
}
