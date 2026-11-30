export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type Claim = {
	slug: string;
	titulo: string;
	ordem: number;
};

export async function fetchClaims(init?: RequestInit): Promise<Claim[]> {
	if (!API_URL) {
		throw new Error("NEXT_PUBLIC_API_URL is not set");
	}
	const response = await fetch(`${API_URL}/api/claims`, init);
	if (!response.ok) {
		throw new Error(`Error ${response.status} while fetching claims`);
	}
	return response.json();
}
