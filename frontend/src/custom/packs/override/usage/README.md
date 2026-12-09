# Usage cache share

This is a display-only extension for the user `/usage` page. It uses the
normalized usage-log fields returned by the existing API:

`cache_read_tokens / (input_tokens + cache_read_tokens + cache_creation_tokens) * 100`

- `input_tokens` is uncached input in these records, not raw OpenAI input usage.
- Output and cache-creation lifetime details are excluded from the calculation.
- Calculate using full token counts; round only the displayed percentage.
- Positive input with no cache reads displays `0.00%`; no input or invalid data
  displays a dash. Per-image rows retain their upstream display.
- This measures recorded cache share. Forced cache billing can reclassify input,
  and the API does not expose a flag to recover physical cache hits separately.

## Upstream sync checks

Keep the upstream page and table. `UsageTable.vue` exposes optional `cache-extra`
and `token-details-extra` slots; only the user page supplies them, using the
active custom pack's `usageCacheIndicator`. A pack without that component and
admin tables keep their upstream display.

After merging upstream changes to either file, run `usageCacheIntegration.spec.ts`
and `cacheShare.spec.ts`. The integration check renders the real user page,
shared table and custom component, so removing either slot or its page wiring
must not silently drop the feature. If upstream adds its own equivalent, compare
the calculation contract before removing this extension to avoid duplicate UI.
