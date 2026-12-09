import { hasProtocol } from 'ufo'

const TWITTER_PROFILE_RE = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:twitter|x)\.com\/@?([^/?#]+)\/?(?:[?#].*)?$/i

function twitterHandle(value: string): string | undefined {
  return value.match(TWITTER_PROFILE_RE)?.[1]?.toLowerCase()
}

/**
 * Adds the `site.twitter` profile to `sameAs`.
 *
 * `site.twitter` can be a handle (`@acme`, `acme`) or a profile URL, with or without a protocol.
 * A handle becomes a `https://twitter.com/` URL. A URL is kept as written.
 * The profile is skipped when `sameAs` already holds it on twitter.com or x.com.
 */
export function withTwitterSameAs(sameAs: unknown, twitter: string): unknown[] {
  const existing = Array.from(new Set([sameAs].flat().filter(Boolean)))
  let profile = twitter
  if (!hasProtocol(twitter)) {
    // `x.com/acme` is a profile URL without a protocol, not a handle
    profile = twitterHandle(twitter)
      ? `https://${twitter}`
      : `https://twitter.com/${twitter.replace(/^@/, '')}`
  }
  const handle = twitterHandle(profile)
  const known = handle && existing.some(entry => typeof entry === 'string' && twitterHandle(entry) === handle)
  if (known || existing.includes(profile))
    return existing
  return [...existing, profile]
}
