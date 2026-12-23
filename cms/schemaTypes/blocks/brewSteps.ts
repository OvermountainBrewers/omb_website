import {OlistIcon as icon} from '@sanity/icons/Olist'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {required, requiredArray} from '../../validations'

/** A numbered timeline of what happened on brew day. */
export const brewStepsType = defineType({
  name: 'brewSteps',
  title: 'Brew steps',
  type: 'object',
  icon,
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string'}),
    defineField({
      name: 'steps',
      title: 'Steps',
      type: 'array',
      validation: requiredArray,
      of: [
        defineArrayMember({
          name: 'brewStep',
          title: 'Step',
          type: 'object',
          icon,
          fields: [
            defineField({name: 'title', title: 'Title', type: 'string', validation: required}),
            defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
            defineField({
              name: 'mishap',
              title: 'Mishap',
              type: 'boolean',
              description: 'Something went wrong here. The step is highlighted.',
              initialValue: false,
            }),
          ],
          preview: {
            select: {title: 'title', description: 'description', mishap: 'mishap'},
            prepare: ({title, description, mishap}) => ({
              title: `${mishap ? '⚠ ' : ''}${title || 'Untitled step'}`,
              subtitle: description,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', steps: 'steps'},
    prepare: ({title, steps}) => {
      const count = Array.isArray(steps) ? steps.length : 0
      return {
        title: title || 'Brew steps',
        subtitle: `Brew steps · ${count} ${count === 1 ? 'step' : 'steps'}`,
      }
    },
  },
})
