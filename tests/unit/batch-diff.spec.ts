import { describe, it, expect } from 'vitest'
import { changedValues, initialPanelValues } from '@/lib/core/batch-diff'
import { defaultFilters } from '@/lib/core/types'

describe('changedValues', () => {
  it('liefert nur geänderte Werte', () => {
    const before = { ...defaultFilters, brightness: 120 }
    const after = { ...before, contrast: 140 }
    expect(changedValues(after, before)).toEqual({ contrast: 140 })
    expect(changedValues(before, before)).toEqual({})
  })
})

describe('initialPanelValues', () => {
  it('übernimmt die Werte des ersten Bildes, fehlende Felder als Standard', () => {
    expect(initialPanelValues({ brightness: 80 }, defaultFilters)).toEqual({
      ...defaultFilters,
      brightness: 80,
    })
    expect(initialPanelValues(undefined, defaultFilters)).toEqual(defaultFilters)
  })
})
