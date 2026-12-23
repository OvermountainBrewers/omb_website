import {DashboardIcon as icon} from '@sanity/icons/Dashboard'
import {defineArrayMember, defineField, defineType, type ValidationContext} from 'sanity'
import {required, requiredArray} from '../../validations'

/** Validates an optional `…Max` field against its sibling `…Min` field. */
function atLeast(minField: string) {
  return (max: number | undefined, context: ValidationContext) => {
    const min = (context.parent as Record<string, unknown> | undefined)?.[minField]
    if (typeof max !== 'number' || typeof min !== 'number') return true
    return max >= min || `Must be at least the minimum (${min}).`
  }
}

/** Target vs actual: what the recipe asked for and what the brew day measured. */
export const brewReadingsType = defineType({
  name: 'brewReadings',
  title: 'Target vs actual',
  type: 'object',
  icon,
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string'}),
    defineField({
      name: 'note',
      title: 'Note',
      type: 'text',
      rows: 2,
      description: 'Optional, shown under the readings.',
    }),
    defineField({
      name: 'readings',
      title: 'Readings',
      type: 'array',
      validation: requiredArray,
      of: [
        defineArrayMember({
          name: 'brewReading',
          title: 'Reading',
          type: 'object',
          icon,
          fieldsets: [
            {name: 'target', title: 'Target', options: {columns: 2}},
            {name: 'actual', title: 'Actual', options: {columns: 2}},
          ],
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'e.g. Original gravity, Mash temperature, ABV.',
              validation: required,
            }),
            defineField({
              name: 'unit',
              title: 'Unit',
              type: 'string',
              description: 'e.g. °F, %, SG. Leave empty for none.',
            }),
            defineField({
              name: 'decimals',
              title: 'Decimal places',
              type: 'number',
              description: '0 to 3. Gravity readings usually use 3.',
              initialValue: 1,
              validation: (rule) => rule.integer().min(0).max(3),
            }),
            defineField({
              name: 'targetMin',
              title: 'Target (or minimum)',
              type: 'number',
              fieldset: 'target',
              validation: required,
            }),
            defineField({
              name: 'targetMax',
              title: 'Target maximum',
              type: 'number',
              fieldset: 'target',
              description: 'Leave empty for a single target value.',
              validation: (rule) => rule.custom(atLeast('targetMin')),
            }),
            defineField({
              name: 'actualMin',
              title: 'Actual (or minimum)',
              type: 'number',
              fieldset: 'actual',
              validation: required,
            }),
            defineField({
              name: 'actualMax',
              title: 'Actual maximum',
              type: 'number',
              fieldset: 'actual',
              description: 'Leave empty for a single measured value.',
              validation: (rule) => rule.custom(atLeast('actualMin')),
            }),
            defineField({
              name: 'estimated',
              title: 'Estimated',
              type: 'boolean',
              description: 'Not measured: shown as "Likely" instead of "Actual".',
              initialValue: false,
            }),
          ],
          preview: {
            select: {
              label: 'label',
              unit: 'unit',
              targetMin: 'targetMin',
              targetMax: 'targetMax',
              actualMin: 'actualMin',
              actualMax: 'actualMax',
              estimated: 'estimated',
            },
            prepare: ({label, unit, targetMin, targetMax, actualMin, actualMax, estimated}) => {
              const range = (min?: number, max?: number) =>
                min === undefined ? '?' : max === undefined ? `${min}` : `${min}–${max}`
              const u = unit ? ` ${unit}` : ''
              return {
                title: label || 'Untitled reading',
                subtitle: `Target ${range(targetMin, targetMax)}${u} · ${
                  estimated ? 'Likely' : 'Actual'
                } ${range(actualMin, actualMax)}${u}`,
              }
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', readings: 'readings'},
    prepare: ({title, readings}) => {
      const count = Array.isArray(readings) ? readings.length : 0
      return {
        title: title || 'Target vs actual',
        subtitle: `Target vs actual · ${count} ${count === 1 ? 'reading' : 'readings'}`,
      }
    },
  },
})
