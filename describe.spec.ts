import { expect } from "chai";

import { SclReasons } from "./reasons.js";

import { describe as describeReasons } from "./describe.js";

/** Every key is required, so a new reason without a case is a compile error */
type Every = {
  [Category in keyof SclReasons]-?: {
    [Key in keyof NonNullable<SclReasons[Category]>]-?: [
      reasons: NonNullable<NonNullable<SclReasons[Category]>[Key]>,
      en: string,
    ];
  };
};

const limit = { scope: "IED", current: 8, max: 10 } as const;
const conflict = "IED1>>LD1>DS1";

const every: Every = {
  target: {
    missing: [[{ tag: "LN0" }], "There is no LN0 to work with."],
    kind: [
      [{ tag: "LDevice", expected: ["Inputs", "LN", "LN0"] }],
      "LDevice does not fit here. Expected Inputs, LN, or LN0.",
    ],
    invalid: [
      [{ tag: "ExtRef" }],
      "This ExtRef cannot be used, as it is incomplete or in the wrong place.",
    ],
    detached: [
      [{ tag: "DataSet" }],
      "This DataSet is no longer in the document.",
    ],
  },
  capability: {
    undeclared: [
      [{ tag: "GSEControl", service: "GOOSE" }],
      "The file does not declare that the device supports GOOSE, which GSEControl needs.",
    ],
    zero: [
      [{ tag: "GSEControl", service: "GOOSE", scope: "IED" }],
      "The device does not support GSEControl: the maximum for GOOSE is 0.",
    ],
    mode: [
      [
        {
          tag: "ReportControl",
          service: "ConfReportControl",
          scope: "IED",
          mode: "buffered",
        },
      ],
      'The device does not support this kind of ReportControl: ConfReportControl does not allow "buffered".',
    ],
    invalid: [
      [{ tag: "DataSet", service: "ConfDataSet", scope: "IED", value: "many" }],
      'The maximum for ConfDataSet is not a whole number: "many".',
    ],
  },
  limit: {
    reached: [
      [{ tag: "ReportControl", requested: 3, ...limit }],
      "There is no room for 3 more ReportControl instances: 8 of 10 used in this IED.",
    ],
    bufferedReached: [
      [{ tag: "ReportControl", requested: 3, ...limit }],
      "There is no room for 3 more buffered ReportControl instances: 8 of 10 used in this IED.",
    ],
  },
  identity: {
    nameTaken: [
      [{ tag: "DataSet", name: "DS1", conflict }],
      'The name "DS1" is already used by another DataSet: IED1>>LD1>DS1.',
    ],
    idTaken: [
      [{ tag: "LNodeType", id: "T1", conflict: "#T1" }],
      'The id "T1" is already used by another LNodeType: #T1.',
    ],
    instanceTaken: [
      [{ tag: "LN", inst: "2", conflict: "IED1>>LD1> LGOS 2" }],
      "Instance 2 of LN is already in use: IED1>>LD1> LGOS 2.",
    ],
    alreadyPresent: [
      [{ tag: "LN", conflict: "IED1>>LD1> LGOS 2" }],
      "Already present: LN IED1>>LD1> LGOS 2.",
    ],
  },
  reference: {
    missing: [
      [{ tag: "GSEControl", attribute: "datSet", value: "DS2" }],
      'The datSet "DS2" of GSEControl does not exist.',
    ],
    inUse: [
      [{ tag: "LNodeType", affected: { LN: ["a", "b"], LN0: ["c"] } }],
      "This LNodeType is still in use: 2 × LN, 1 × LN0.",
    ],
  },
  mapping: {
    missing: [
      [{ tag: "GSE", iedName: "IED1", apName: "AP1" }],
      'Access point "AP1" of IED "IED1" is not connected to a subnetwork.',
    ],
  },
  restriction: {
    mismatch: [
      [
        {
          tag: "ExtRef",
          differences: [
            { attribute: "pServT", expected: "GOOSE", actual: "SMV" },
            { attribute: "pDO", expected: "Pos", actual: "" },
          ],
        },
      ],
      'The data does not match this ExtRef: pServT must be "GOOSE" but is "SMV"; pDO must be "Pos" but is missing.',
    ],
    notEditable: [
      [{ tag: "LN", attribute: "setSrcRef" }],
      "The device does not allow setSrcRef of LN to be changed.",
    ],
  },
};

const cases = Object.entries(every).flatMap(([category, keys]) =>
  Object.entries(keys).map(([key, [list, en]]) => ({
    name: `${category}.${key}`,
    reasons: { [category]: { [key]: list } } as SclReasons,
    en,
  })),
);

describe("Function to describe reasons", () => {
  describe("in English", () =>
    cases.forEach(({ name, reasons, en }) =>
      it(`describes ${name}`, () =>
        expect(describeReasons(reasons)).to.equal(en)),
    ));

  describe("in German", () =>
    cases.forEach(({ name, reasons, en }) =>
      it(`describes ${name}`, () => {
        const text = describeReasons(reasons, { locale: "de" });
        expect(text).to.not.equal(en);
        expect(text).to.not.match(/undefined|\[object/);
        // the text for a reason that is not known includes its name
        expect(text).to.not.include(name);
      }),
    ));

  it("describes room for a single element", () =>
    expect(
      describeReasons({
        limit: {
          reached: [
            {
              tag: "DataSet",
              scope: "IED",
              current: 12,
              requested: 1,
              max: 12,
            },
          ],
        },
      }),
    ).to.equal(
      "There is no room for another DataSet: 12 of 12 used in this IED.",
    ));

  it("describes a maximum that is not there", () =>
    expect(
      describeReasons({
        capability: {
          invalid: [
            {
              tag: "DataSet",
              service: "ConfDataSet",
              scope: "IED",
              value: "",
            },
          ],
        },
      }),
    ).to.equal("The maximum for ConfDataSet is missing."));

  it("puts each reason on its own line", () =>
    expect(
      describeReasons({
        target: { missing: [{ tag: "LN0" }] },
        identity: {
          nameTaken: [
            { tag: "GSEControl", name: "g1", conflict: "A" },
            { tag: "DataSet", name: "d1", conflict: "B" },
          ],
        },
      }).split("\n"),
    ).to.have.lengthOf(3));

  it("returns an empty text without reasons", () =>
    expect(describeReasons({})).to.equal(""));

  it("uses the language of a regional locale", () =>
    expect(describeReasons(cases[0].reasons, { locale: "de-CH" })).to.equal(
      describeReasons(cases[0].reasons, { locale: "de" }),
    ));

  it("falls back to English for other languages", () =>
    expect(describeReasons(cases[0].reasons, { locale: "xx" })).to.equal(
      cases[0].en,
    ));

  it("names a reason that a newer scl-lib may return", () => {
    const newer = {
      limit: { added: [{ tag: "DataSet" }] },
      future: { key: [{ tag: "IED" }] },
    } as SclReasons;

    expect(describeReasons(newer)).to.equal(
      "This is not possible for DataSet (limit.added).\n" +
        "This is not possible for IED (future.key).",
    );
    expect(describeReasons(newer, { locale: "de" })).to.include("limit.added");
  });
});
