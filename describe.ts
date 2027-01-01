import { Reason, SclReasons } from "./reasons.js";

import { de } from "./locales/de.js";
import { en } from "./locales/en.js";
import { Locale } from "./locales/locale.js";

const locales = new Map<string, Locale>([
  ["de", de],
  ["en", en],
]);

export type DescribeOptions = {
  /** A language tag such as `de` or `de-CH`. Default, and the fallback for a
   * language without translation, is `en` */
  locale?: string;
};

type AnyMessages = Partial<
  Record<string, Partial<Record<string, (reason: Reason) => string>>>
>;

/**
 * Describes why an scl-lib check does not allow an operation
 * @example
 * ```ts
 * const result = checkInsertIed(scl, ied, { all: true });
 * if (!result.allowed) message.textContent = describe(result.reasons);
 * ```
 * @param reasons - The reasons from the result of a check
 * @param options.locale - The language of the text. Default is `en`
 * @returns Plain text with one line for each reason. It contains names from the
 * SCL file, so do not insert it as HTML
 */
export function describe(
  reasons: SclReasons,
  options: DescribeOptions = {},
): string {
  const language = (options.locale ?? "en").split("-")[0].toLowerCase();
  const { messages, unknown } = locales.get(language) ?? en;

  return Object.entries(reasons)
    .flatMap(([category, keys]) =>
      Object.entries<Reason[]>(keys).flatMap(([key, list]) => {
        // A newer scl-lib can return reasons that are not known here
        const message = (messages as unknown as AnyMessages)[category]?.[key];
        return list.map((reason) =>
          message ? message(reason) : unknown(`${category}.${key}`, reason.tag),
        );
      }),
    )
    .join("\n");
}
