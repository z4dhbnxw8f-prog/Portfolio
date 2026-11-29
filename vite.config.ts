import { sites } from '@openai/sites-vite-plugin';
import tailwindcss from '@tailwindcss/postcss';
import vinext from 'vinext';
import { defineConfig, type Plugin } from 'vite';
import hostingConfig from './.openai/hosting.json';

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  '00000000-0000-4000-8000-000000000000';

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

const localBindingConfig = {
  main: 'vinext/server/fetch-handler',
  compatibility_flags: ['nodejs_compat'],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: 'site-creator-d1',
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: 'site-creator-r2',
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import('@cloudflare/vite-plugin');

  return {
    css: { postcss: { plugins: [tailwindcss()] } },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      vinext(),
      {
        name: 'fix-vinext-dev-browser-defines',
        apply: 'serve',
        enforce: 'pre',
        transform(code, id) {
          if (this.environment.config.consumer !== 'client') return;
          if (!id.includes('/vinext/') && !id.includes('/node_modules/.vite/')) return;
          if (!code.includes('process.env.')) return;
          // Use Vinext's resolved browser constants instead of relying on
          // Vite's global process injection during client-side navigation.
          const defines = this.environment.config.define ?? {};
          let changed = false;
          const transformed = code.replace(/\bprocess\.env\.[A-Za-z_$][\w$]*/g, (key) => {
            if (!Object.hasOwn(defines, key)) return key;
            changed = true;
            const value = defines[key];
            return `(${typeof value === 'string' ? value : JSON.stringify(value) ?? 'undefined'})`;
          });
          if (changed) return { code: transformed, map: null };
        },
      } satisfies Plugin,
      sites(),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        config: localBindingConfig,
      }),
    ],
  };
});
