import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: { index: 'src/index.ts', ui: 'src/ui/index.ts' },
  sourcemap: true,
  target: 'node24',
  format: ['cjs', 'esm'],
  dts: true,
  outDir: 'dist',
  clean: true,
})
