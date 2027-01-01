import { LimitReason } from "../reasons.js";

import { Locale } from "./locale.js";

const anyOf = new Intl.ListFormat("de", { type: "disjunction" });

function full(reason: LimitReason, element: string): string {
  const { current, requested, max, scope } = reason;
  const wanted =
    requested === 1
      ? `ein weiteres Element ${element}`
      : `${requested} weitere Instanzen von ${element}`;

  return `Kein Platz für ${wanted}: ${current} von ${max} belegt (${scope}).`;
}

export const de: Locale = {
  messages: {
    target: {
      missing: ({ tag }) => `Das benötigte Element ${tag} ist nicht vorhanden.`,
      kind: ({ tag, expected }) =>
        `${tag} passt hier nicht. Erwartet: ${anyOf.format(expected)}.`,
      invalid: ({ tag }) =>
        `Dieses Element ${tag} ist unvollständig oder an der falschen Stelle und kann nicht verwendet werden.`,
      detached: ({ tag }) =>
        `Dieses Element ${tag} ist nicht mehr im Dokument.`,
    },
    capability: {
      undeclared: ({ tag, service }) =>
        `Laut Datei ist ${service} für das Gerät nicht deklariert, wird aber für ${tag} benötigt.`,
      zero: ({ tag, service }) =>
        `Das Gerät unterstützt ${tag} nicht: Das Maximum für ${service} ist 0.`,
      mode: ({ tag, service, mode }) =>
        `Das Gerät unterstützt diese Art von ${tag} nicht: ${service} erlaubt "${mode}" nicht.`,
      invalid: ({ service, value }) =>
        value
          ? `Das Maximum für ${service} ist keine ganze Zahl: "${value}".`
          : `Das Maximum für ${service} fehlt.`,
    },
    limit: {
      reached: (reason) => full(reason, reason.tag),
      bufferedReached: (reason) => full(reason, `${reason.tag} (gepuffert)`),
    },
    identity: {
      nameTaken: ({ tag, name, conflict }) =>
        `Der Name "${name}" wird bereits von einem anderen Element ${tag} verwendet: ${conflict}.`,
      idTaken: ({ tag, id, conflict }) =>
        `Die ID "${id}" wird bereits von einem anderen Element ${tag} verwendet: ${conflict}.`,
      instanceTaken: ({ tag, inst, conflict }) =>
        `Instanz ${inst} von ${tag} wird bereits verwendet: ${conflict}.`,
      alreadyPresent: ({ tag, conflict }) =>
        `Bereits vorhanden: ${tag} ${conflict}.`,
    },
    reference: {
      missing: ({ tag, attribute, value }) =>
        `${attribute} "${value}" von ${tag} existiert nicht.`,
      inUse: ({ tag, affected }) => {
        const users = Object.entries(affected)
          .map(([user, identities]) => `${identities.length} × ${user}`)
          .join(", ");
        return `Dieses Element ${tag} wird noch verwendet: ${users}.`;
      },
    },
    mapping: {
      missing: ({ iedName, apName }) =>
        `Access Point "${apName}" von IED "${iedName}" ist mit keinem Subnetz verbunden.`,
    },
    restriction: {
      mismatch: ({ tag, differences }) => {
        const details = differences
          .map(
            ({ attribute, expected, actual }) =>
              `${attribute} muss "${expected}" sein, ${actual ? `ist aber "${actual}"` : "fehlt aber"}`,
          )
          .join("; ");
        return `Die Daten passen nicht zu diesem Element ${tag}: ${details}.`;
      },
      notEditable: ({ tag, attribute }) =>
        `Das Gerät erlaubt keine Änderung von ${attribute} in ${tag}.`,
    },
  },
  unknown: (key, tag) => `Für ${tag} nicht möglich (${key}).`,
};
