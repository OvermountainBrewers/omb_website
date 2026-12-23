import {LemonIcon as icon} from '@sanity/icons/Lemon'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {required, requiredArray} from '../../validations'

/** Beer colours, light to dark. The site draws each glass in one of these. */
export const beerColors = [
  {title: 'Pale (pilsner, light lager)', value: 'pale'},
  {title: 'Gold (blonde, IPA)', value: 'gold'},
  {title: 'Amber (amber ale, märzen)', value: 'amber'},
  {title: 'Copper (red ale, ESB)', value: 'copper'},
  {title: 'Brown (brown ale, dunkel)', value: 'brown'},
  {title: 'Black (porter, stout)', value: 'black'},
]

/** A row of glasses: what was poured, or is about to be. */
export const beerFlightType = defineType({
  name: 'beerFlight',
  title: 'Beer flight',
  type: 'object',
  icon,
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string'}),
    defineField({
      name: 'beers',
      title: 'Beers',
      type: 'array',
      validation: requiredArray,
      of: [
        defineArrayMember({
          name: 'beer',
          title: 'Beer',
          type: 'object',
          icon,
          fields: [
            defineField({name: 'name', title: 'Name', type: 'string', validation: required}),
            defineField({
              name: 'color',
              title: 'Colour',
              type: 'string',
              options: {list: beerColors, layout: 'dropdown'},
              validation: required,
            }),
            defineField({
              name: 'note',
              title: 'Note',
              type: 'string',
              description: 'Optional, e.g. "Brewed by Sam" or "6.2% ABV".',
            }),
            defineField({
              name: 'upNext',
              title: 'Up next',
              type: 'boolean',
              description: 'On the list but not tasted yet: drawn as an empty glass.',
              initialValue: false,
            }),
          ],
          preview: {
            select: {title: 'name', color: 'color', note: 'note', upNext: 'upNext'},
            prepare: ({title, color, note, upNext}) => ({
              title: title || 'Untitled beer',
              subtitle: [upNext ? 'Up next' : color, note].filter(Boolean).join(' · '),
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', beers: 'beers'},
    prepare: ({title, beers}) => {
      const count = Array.isArray(beers) ? beers.length : 0
      return {
        title: title || 'Beer flight',
        subtitle: `Beer flight · ${count} ${count === 1 ? 'beer' : 'beers'}`,
      }
    },
  },
})
