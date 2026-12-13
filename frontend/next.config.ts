import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	cacheComponents: true,
	env: {
		NEXT_PUBLIC_BUILT_AT: new Date().toISOString(),
	},
	partialPrefetching: true,
	devIndicators: false,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
};

export default nextConfig;
