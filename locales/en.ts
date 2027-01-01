import { LimitReason } from "../reasons.js";

import { Locale } from "./locale.js";

const anyOf = new Intl.ListFormat("en", { type: "disjunction" });

function full(reason: LimitReason, element: string): string {
  const { current, requested, max, scope } = reason;
  const wanted =
    requested === 1
      ? `another ${element}`
      : `${requested} more ${element} instances`;

  return `There is no room for ${wanted}: ${current} of ${max} used in this ${scope}.`;
}

export const en: Locale = {
  messages: {
    target: {
      missing: ({ tag }) => `There is no ${tag} to work with.`,
      kind: ({ tag, expected }) =>
        `${tag} does not fit here. Expected ${anyOf.format(expected)}.`,
      invalid: ({ tag }) =>
        `This ${tag} cannot be used, as it is incomplete or in the wrong place.`,
      detached: ({ tag }) => `This ${tag} is no longer in the document.`,
    },
    capability: {
      undeclared: ({ tag, service }) =>
        `The file does not declare that the device supports ${service}, which ${tag} needs.`,
      zero: ({ tag, service }) =>
        `The device does not support ${tag}: the maximum for ${service} is 0.`,
      mode: ({ tag, service, mode }) =>
        `The device does not support this kind of ${tag}: ${service} does not allow "${mode}".`,
      invalid: ({ service, value }) =>
        value
          ? `The maximum for ${service} is not a whole number: "${value}".`
          : `The maximum for ${service} is missing.`,
    },
    limit: {
      reached: (reason) => full(reason, reason.tag),
      bufferedReached: (reason) => full(reason, `buffered ${reason.tag}`),
    },
    identity: {
      nameTaken: ({ tag, name, conflict }) =>
        `The name "${name}" is already used by another ${tag}: ${conflict}.`,
      idTaken: ({ tag, id, conflict }) =>
        `The id "${id}" is already used by another ${tag}: ${conflict}.`,
      instanceTaken: ({ tag, inst, conflict }) =>
        `Instance ${inst} of ${tag} is already in use: ${conflict}.`,
      alreadyPresent: ({ tag, conflict }) =>
        `Already present: ${tag} ${conflict}.`,
    },
    reference: {
      missing: ({ tag, attribute, value }) =>
        `The ${attribute} "${value}" of ${tag} does not exist.`,
      inUse: ({ tag, affected }) => {
        const users = Object.entries(affected)
          .map(([user, identities]) => `${identities.length} × ${user}`)
          .join(", ");
        return `This ${tag} is still in use: ${users}.`;
      },
    },
    mapping: {
      missing: ({ iedName, apName }) =>
        `Access point "${apName}" of IED "${iedName}" is not connected to a subnetwork.`,
    },
    restriction: {
      mismatch: ({ tag, differences }) => {
        const details = differences
          .map(
            ({ attribute, expected, actual }) =>
              `${attribute} must be "${expected}" but is ${actual ? `"${actual}"` : "missing"}`,
          )
          .join("; ");
        return `The data does not match this ${tag}: ${details}.`;
      },
      notEditable: ({ tag, attribute }) =>
        `The device does not allow ${attribute} of ${tag} to be changed.`,
    },
  },
  unknown: (key, tag) => `This is not possible for ${tag} (${key}).`,
};
