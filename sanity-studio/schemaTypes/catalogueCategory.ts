import {defineType, defineField} from 'sanity'

export const catalogueCategory = defineType({
  name: 'catalogueCategory',
  title: 'Product Category',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Category', type: 'string', validation: rule => rule.required()}),
    defineField({name: 'slug', title: 'Category ID', type: 'slug', options: {source: 'title'}, validation: rule => rule.required()}),
  ],
  preview: {select: {title: 'title'}},
  orderings: [{title: 'Name', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]}],
})
