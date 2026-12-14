import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  /* Images : tailles préparées par `npm run images`, servies telles quelles.
   * Le service /_next/image de l'hébergeur n'est plus sollicité (voir app/image-loader.ts). */
  images: {
    loader: "custom",
    loaderFile: "./app/image-loader.ts",
    // Les largeurs que le navigateur peut demander : elles correspondent à l'échelle du script.
    deviceSizes: [480, 960, 1616],
    imageSizes: [96, 240],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
