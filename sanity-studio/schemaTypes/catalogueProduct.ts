import {defineType, defineField} from 'sanity'

export const catalogueProduct = defineType({
  name: 'catalogueProduct',
  title: 'Catalogue Product',
  type: 'document',
  fields: [
    defineField({name: 'sku', title: 'Product code', type: 'string', readOnly: true, validation: rule => rule.required()}),
    defineField({name: 'productName', title: 'Product', type: 'string', readOnly: true, validation: rule => rule.required()}),
    defineField({name: 'variant', title: 'Colour / variant', type: 'string', readOnly: true}),
    defineField({
      name: 'categories', title: 'Homepage categories', type: 'array',
      of: [{type: 'reference', to: [{type: 'catalogueCategory'}]}],
      description: 'Select every relevant category from the Boxwish homepage.',
    }),
    defineField({
      name: 'hashtags', title: 'Hashtags', type: 'array', of: [{type: 'string'}],
      options: {layout: 'tags'},
      description: 'Add searchable labels without the # symbol. You can create new labels here.',
    }),
  ],
  preview: {select: {title: 'productName', subtitle: 'sku', variant: 'variant'}, prepare({title, subtitle, variant}) {
    return {title: `${subtitle || ''} · ${title || ''}`, subtitle: variant || ''}
  }},
  orderings: [{title: 'Product code', name: 'skuAsc', by: [{field: 'sku', direction: 'asc'}]}],
})
