# scl-lib-utils

Helpers for applications that use [scl-lib](https://github.com/openscd/scl-lib).

> **Draft.** This goes with the [check API proposal](https://github.com/openscd/scl-lib/pull/161) for scl-lib and is not published yet.

## Describe why an operation is not possible

scl-lib checks return data, not sentences. `describe` turns that data into text for the user:

```ts
import { checkInsertIed } from "@openscd/scl-lib";
import { describe } from "@openscd/scl-lib-utils";

const result = checkInsertIed(scl, ied, { all: true });

insertButton.disabled = !result.allowed;
if (!result.allowed) message.textContent = describe(result.reasons);
// The name "IED1" is already used by another IED: IED1.
```

- Each reason is on its own line.
- The result is plain text with names from the SCL file. Do not insert it as HTML.
- The wording can change in any release. To act on a reason, use the data from scl-lib and not the text.

### Languages

```ts
describe(result.reasons, { locale: "de" });
// Der Name "IED1" wird bereits von einem anderen Element IED verwendet: IED1.
```

English (`en`, the default) and German (`de`) are available. A regional locale such as `de-CH` uses its language, and any other language falls back to English.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), which also explains how this library keeps in step with scl-lib.
