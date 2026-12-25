# Agent Guidelines

Bundle-specific rules for `@miorin/dsh-ios-top-clearance`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, `plugins/AGENTS.md`, and `.agents/skills/`.

## Scope

This bundle adds top clearance for DSH as an iOS Home Screen app.
The header of [src/client/index.ts](src/client/index.ts) explains the scroll blur band,
the 16px clearance, and the DSH frame’s positioning; read it before changing the client.
Tuning notes are in [docs/README.md](docs/README.md).

## Documentation and locales

- Read [DESIGN.md](DESIGN.md) before changing product behavior, and index implementation notes
  and verification records in [docs/README.md](docs/README.md).
- Maintain all eight locales (`en`, `zh`, `ja`, `de`, `es`, `fr`, `pt`, `ru`) together across `locale/*.json`.
  The plugin adds no runtime text, so `locale/*.json` holds only Plugin Manager metadata.
- Write design and development documents in Chinese.

## Structure and boundaries

- Limit the behavior to iOS Home Screen apps with `navigator.standalone === true`,
  and put the width limit in CSS so that it follows viewport changes.
- Reserve the space on `#root`, so that the drawer toggle, header, and drawer move down together.
- The [Host half](src/host/index.ts) is an empty module that the [bundle patch](cordis.patch.yml) loads.

## Build, check, and format

- For device checks, use a temporary profile to confirm the title and drawer toggle positions
  in the iOS Home Screen app, and compare with an ordinary browser tab.
