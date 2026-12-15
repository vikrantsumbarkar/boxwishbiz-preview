import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Boxwish Product Catalogue',
  projectId: 'vct4emfu',
  dataset: 'production',
  plugins: [structureTool()],
  schema: {types: schemaTypes},
})
