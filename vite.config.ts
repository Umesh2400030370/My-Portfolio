import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { projects } from './src/content'

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/gsap/')) return 'gsap'
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.module.js')) return 'three-renderer'
        },
      },
    },
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'case-study-pages',
      enforce: 'post',
      generateBundle(_, bundle) {
        const home = bundle['index.html']
        if (home?.type !== 'asset') this.error('Portfolio entry page is missing')
        for (const project of projects) {
          const title = project.name + ' | Umesh Reddy Vadisela'
          const html = String(home.source)
            .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
            .replace(/(<meta name="description" content=")[^"]+/, '$1' + project.description)
            .replace(/(<meta property="og:title" content=")[^"]+/, '$1' + title)
            .replace(/(<meta property="og:description" content=")[^"]+/, '$1' + project.description)
            .replace(/<link rel="preload" as="image"[^>]*>/, '')
          this.emitFile({ type:'asset', fileName:'work/' + project.slug + '/index.html', source:html })
        }
      },
    },
  ],
})
