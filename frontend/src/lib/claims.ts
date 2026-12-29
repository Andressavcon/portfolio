import type { Claim } from "./api";

export type ClaimStatus = "available" | "soon";

export type ClaimLinks = {
	run?: string;
	code?: string;
	endpoint?: string;
	test?: string;
};

export type ClaimMeta = {
	stack: string;
	status: ClaimStatus;
	links?: ClaimLinks;
};

const BLOB = "https://github.com/Andressavcon/portfolio/blob/main";
const TREE = "https://github.com/Andressavcon/portfolio/tree/main";
const API = "https://api.andressavcon.com.br";

export const CLAIM_META: Record<string, ClaimMeta> = {
	"api-rest": {
		stack: "JAVA 21 · SPRING BOOT · JPA · POSTGRESQL · FLYWAY · OPENAPI",
		status: "available",
		links: {
			run: `${API}/swagger-ui.html`,
			code: `${TREE}/backend/api/src/main/java/dev/andressa/api`,
			endpoint: `${API}/api/claims`,
			test: `${TREE}/backend/api/src/test/java/dev/andressa/api`,
		},
	},
	"fila-estados": {
		stack: "RABBITMQ · RETRY · DLQ · SSE",
		status: "available",
		links: {
			code: `${TREE}/backend/api/src/main/java/dev/andressa/api/jobs`,
			test: `${TREE}/backend/api/src/test/java/dev/andressa/api/jobs`,
		},
	},
	"versoes-envers": { stack: "HIBERNATE ENVERS · AUDIT", status: "soon" },
	"seguranca-rbac": { stack: "KEYCLOAK · OAUTH2 · JWT · RBAC", status: "soon" },
	"ia-glossario": { stack: "GENAI · CONTEXT · RATE LIMIT", status: "soon" },
	similaridade: { stack: "EMBEDDINGS · PGVECTOR", status: "soon" },
	relatorios: { stack: "OPENPDF · APACHE POI · PDF · EXCEL", status: "soon" },
	agendamento: { stack: "@SCHEDULED · SHEDLOCK", status: "soon" },
	"front-end": {
		stack: "REACT · NEXT.JS · TYPESCRIPT · TAILWIND · I18NEXT",
		status: "available",
		links: {
			run: "/raio-x",
			code: `${BLOB}/frontend/src/components/xray/XRayPlayground.tsx`,
			test: `${BLOB}/frontend/src/lib/xray.test.ts`,
		},
	},
	observabilidade: {
		stack: "LOGS · METRICS · TRACEID · MONGODB",
		status: "soon",
	},
	testes: {
		stack: "JUNIT 5 · MOCKITO · TESTCONTAINERS · VITEST",
		status: "available",
		links: {
			run: "https://github.com/Andressavcon/portfolio/actions",
			code: `${BLOB}/.github/workflows/ci.yml`,
			test: `${TREE}/frontend/src/components`,
		},
	},
	"docker-ci-cd": {
		stack: "DOCKER · COMPOSE · GITHUB ACTIONS · CLOUD",
		status: "available",
		links: {
			run: "https://github.com/Andressavcon/portfolio/pkgs/container/prova-api",
			code: `${TREE}/infra`,
			endpoint: `${API}/actuator/health`,
			test: `${BLOB}/.github/workflows/ci.yml`,
		},
	},
};

export const FALLBACK_CLAIMS: Claim[] = Object.keys(CLAIM_META).map(
	(slug, index) => ({
		slug,
		titulo: slug,
		ordem: index + 1,
	}),
);

export type ClaimEntry = {
	claim: Claim;
	number: string;
	meta?: ClaimMeta;
};

export function claimNumber(index: number) {
	return String(index + 1).padStart(2, "0");
}

export function splitClaims(
	claims: Claim[],
	meta: Record<string, ClaimMeta> = CLAIM_META,
) {
	const entries: ClaimEntry[] = [...claims]
		.sort((a, b) => a.ordem - b.ordem)
		.map((claim, index) => ({
			claim,
			number: claimNumber(index),
			meta: meta[claim.slug],
		}));
	return {
		ready: entries.filter((entry) => entry.meta?.status === "available"),
		coming: entries.filter((entry) => entry.meta?.status !== "available"),
	};
}

export function claimProgress(meta: Record<string, ClaimMeta> = CLAIM_META) {
	const all = Object.values(meta);
	const live = all.filter((entry) => entry.status === "available").length;
	const total = all.length;
	return { live, total, ratio: total ? live / total : 0 };
}
