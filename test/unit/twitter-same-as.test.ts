import { describe, expect, it } from 'vitest'
import { withTwitterSameAs } from '../../src/runtime/app/utils/twitter'

const github = 'https://github.com/acme'

describe('withTwitterSameAs', () => {
  it.each([
    ['@acme', 'https://twitter.com/acme'],
    ['acme', 'https://twitter.com/acme'],
    ['https://x.com/acme', 'https://x.com/acme'],
    ['https://twitter.com/acme', 'https://twitter.com/acme'],
    ['x.com/acme', 'https://x.com/acme'],
    ['www.twitter.com/acme', 'https://www.twitter.com/acme'],
  ])('adds %s as %s', (twitter, profile) => {
    expect(withTwitterSameAs([github], twitter)).toEqual([github, profile])
  })

  it.each([
    ['https://x.com/acme', '@acme'],
    ['https://www.twitter.com/Acme/', 'https://x.com/acme'],
    ['https://twitter.com/acme', 'https://x.com/ACME'],
  ])('keeps %s when site.twitter is %s', (existing, twitter) => {
    expect(withTwitterSameAs([github, existing], twitter)).toEqual([github, existing])
  })

  it('adds a different handle on the same host', () => {
    expect(withTwitterSameAs(['https://x.com/acme'], '@acmehq')).toEqual(['https://x.com/acme', 'https://twitter.com/acmehq'])
  })

  it('accepts a scalar or missing sameAs', () => {
    expect(withTwitterSameAs(github, '@acme')).toEqual([github, 'https://twitter.com/acme'])
    expect(withTwitterSameAs(undefined, '@acme')).toEqual(['https://twitter.com/acme'])
  })
})
