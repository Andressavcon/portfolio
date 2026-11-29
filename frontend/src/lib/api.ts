export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type Claim = {
	slug: string;
	titulo: string;
	ordem: number;
};

export async function listarClaims(): Promise<Claim[]> {
	if (!API_URL) {
		throw new Error("NEXT_PUBLIC_API_URL não configurada");
	}
	const resposta = await fetch(`${API_URL}/api/claims`);
	if (!resposta.ok) {
		throw new Error(`Erro ${resposta.status} ao buscar as afirmações`);
	}
	return resposta.json();
}
