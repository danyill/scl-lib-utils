import { SclReasons } from "../reasons.js";

type Entry<List> = NonNullable<List> extends (infer Item)[] ? Item : never;

/** One message for each reason. A missing one is a compile error */
export type Messages = {
  [Category in keyof SclReasons]-?: {
    [Key in keyof NonNullable<SclReasons[Category]>]-?: (
      reason: Entry<NonNullable<SclReasons[Category]>[Key]>,
    ) => string;
  };
};

export type Locale = {
  messages: Messages;
  /** For a reason that this version does not know. `key` is its full name,
   * e.g. `limit.reached` */
  unknown: (key: string, tag: string) => string;
};
