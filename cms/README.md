# Sanity Clean Content Studio

Congratulations, you have now installed the Sanity Content Studio, an open source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the community Slack](https://slack.sanity.io/?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)

## TypeScript tooling

TypeScript is installed side by side, as the TypeScript 7.0 announcement recommends
(https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/):

- `@typescript/native` is `typescript@7`. It provides the `tsc` that `yarn typecheck` runs.
- `typescript` is an alias for `@typescript/typescript6`, the 6.0 compiler API.
  ESLint's parser (typescript-eslint) still needs that API, because TypeScript 7 does not ship it.

Drop the alias once typescript-eslint supports TypeScript 7.
