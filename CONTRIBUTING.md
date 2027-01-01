# Contributing

## Getting started

```sh
npm ci
npm run lint    # types, including the tests, then eslint and prettier
npm run build
npm test
```

`npm run format` fixes the formatting. The tests need Chrome.

Use [conventional commits](https://www.conventionalcommits.org/) with the folder or function as the scope, for example `feat(locales): add French`.

## How this library relates to scl-lib

scl-lib decides **whether** an operation is possible and returns the reasons as data. This library only puts those reasons into words.

- Rules about SCL belong in scl-lib. If a message needs a value that the reason does not have, add the field in scl-lib first.
- scl-lib does not depend on this library.
- This library needs only the types of scl-lib, not its code.

### Versions

**The version numbers are independent.** There is no need for version 2.3 of one to go with version 2.3 of the other, because they stay compatible in both directions:

| Installed | What happens |
|---|---|
| scl-lib is older | Some messages are never used |
| scl-lib is newer | A reason that is not known here gets a general text with its name, for example "This is not possible for DataSet (limit.added)." |

This works because scl-lib promises that its [vocabulary only grows](https://github.com/openscd/scl-lib/pull/161): reasons and fields are added, but never removed or given another meaning.

For this library, the version changes as follows:

| Change | Version |
|---|---|
| Correct or improve a text | Patch |
| Add a message for a new reason, or a language | Minor |
| Change or remove something exported, or need a newer scl-lib | Major |

### Where the types come from

**For now,** `reasons.ts` is a copy of `foundation/reasons.ts` in the scl-lib check API trial, because no release of scl-lib has these types yet. Do not edit it here. If the types change in scl-lib, copy the file again and keep the comment at the top.

**Once scl-lib has released them:**

1. Add `@openscd/scl-lib` as a development dependency, and as a peer dependency from that version on, for example `">=2.1.0"`. An open range is enough, as the vocabulary only grows.
2. Import the types from `@openscd/scl-lib` and delete `reasons.ts`.
3. Remove `"private": true` from `package.json` and set up the release.

### When scl-lib adds a reason

1. Update the types: copy `reasons.ts` again, or later update the development dependency.
2. Run `npm run lint`. TypeScript reports every language and the test that lack the new reason.
3. Add the message to each file in `locales/`, and a case to `describe.spec.ts`.
4. Release a minor version.

The scl-lib change does not have to wait for this. Until then, users see the general text. A new **field** on an existing reason causes no error, so check whether the message should use it.

## Writing messages

- Say what is wrong in one sentence. Name the values that were compared, such as "8 of 10 used".
- Keep the names of SCL elements and attributes as they are, in every language.
- Do not suggest a solution. That depends on the application.
- Do not say that the device lacks something when only the file is silent about it.

## Adding a language

1. Copy `locales/en.ts` to a file named after the language, for example `locales/fr.ts`, and translate it. TypeScript makes sure that no message is missing.
2. Register it in `describe.ts`.
3. Add it to the tests and to the README.
4. Ask someone who speaks the language and knows IEC 61850 to review it.
