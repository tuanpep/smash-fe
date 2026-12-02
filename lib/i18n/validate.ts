import {
  parse,
  TYPE,
  type MessageFormatElement,
} from "@formatjs/icu-messageformat-parser";

export type Messages = Record<string, unknown>;

export interface ValidationError {
  key?: string;
  type:
    | "forbidden_namespace"
    | "key_mismatch"
    | "empty_value"
    | "icu_parse_error"
    | "icu_variable_mismatch"
    | "icu_structure_mismatch";
  message: string;
  details?: Record<string, unknown>;
}

function extractKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) {
    return [prefix];
  }

  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      keys.push(...extractKeys(value, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

function getValue(obj: Messages, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

type BranchMap = Map<string, Set<string>>;

function extractICUInfo(text: string): {
  variables: Set<string>;
  plurals: BranchMap;
  selects: BranchMap;
  error?: string;
} {
  const variables = new Set<string>();
  const plurals: BranchMap = new Map();
  const selects: BranchMap = new Map();

  try {
    const ast = parse(text);

    function traverse(elements: MessageFormatElement[]) {
      for (const el of elements) {
        switch (el.type) {
          case TYPE.argument:
          case TYPE.number:
          case TYPE.date:
          case TYPE.time:
            variables.add(el.value);
            break;
          case TYPE.plural: {
            variables.add(el.value);
            const branches = new Set(Object.keys(el.options));
            plurals.set(el.value, branches);
            for (const option of Object.values(el.options)) {
              traverse(option.value);
            }
            break;
          }
          case TYPE.select: {
            variables.add(el.value);
            const branches = new Set(Object.keys(el.options));
            selects.set(el.value, branches);
            for (const option of Object.values(el.options)) {
              traverse(option.value);
            }
            break;
          }
          case TYPE.tag:
            traverse(el.children);
            break;
          default:
            break;
        }
      }
    }

    traverse(ast);

    for (const [varName, branches] of plurals) {
      if (!branches.has("other")) {
        return {
          variables,
          plurals,
          selects,
          error: `Plural variable {${varName}} is missing required "other" branch`,
        };
      }
    }
  } catch (error) {
    return {
      variables,
      plurals,
      selects,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  return { variables, plurals, selects };
}

function compareBranchMaps(
  left: BranchMap,
  right: BranchMap,
  kind: "plural" | "select",
  key: string,
  leftLabel: string,
  rightLabel: string,
  errors: ValidationError[],
) {
  for (const [varName, leftBranches] of left) {
    const rightBranches = right.get(varName);
    if (!rightBranches) {
      errors.push({
        key,
        type: "icu_structure_mismatch",
        message: `${leftLabel} has ${kind} {${varName}} but ${rightLabel} does not in ${key}`,
      });
      continue;
    }

    const leftSorted = Array.from(leftBranches).sort();
    const rightSorted = Array.from(rightBranches).sort();
    if (JSON.stringify(leftSorted) !== JSON.stringify(rightSorted)) {
      errors.push({
        key,
        type: "icu_structure_mismatch",
        message: `${kind[0]!.toUpperCase()}${kind.slice(1)} branches differ for {${varName}} in ${key}`,
        details: {
          [leftLabel.toLowerCase()]: leftSorted,
          [rightLabel.toLowerCase()]: rightSorted,
        },
      });
    }
  }

  for (const varName of right.keys()) {
    if (!left.has(varName)) {
      errors.push({
        key,
        type: "icu_structure_mismatch",
        message: `${rightLabel} has ${kind} {${varName}} but ${leftLabel} does not in ${key}`,
      });
    }
  }
}

export function validateMessages(
  vi: Messages,
  en: Messages,
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (Object.hasOwn(vi, "Sample") || Object.hasOwn(en, "Sample")) {
    errors.push({
      type: "forbidden_namespace",
      message: 'Forbidden "Sample" namespace present',
    });
  }

  const viKeys = extractKeys(vi);
  const enKeys = extractKeys(en);

  const viSet = new Set(viKeys);
  const enSet = new Set(enKeys);

  for (const key of viKeys.filter((k) => !enSet.has(k))) {
    errors.push({
      key,
      type: "key_mismatch",
      message: `Key in Vietnamese but missing in English: ${key}`,
    });
  }

  for (const key of enKeys.filter((k) => !viSet.has(k))) {
    errors.push({
      key,
      type: "key_mismatch",
      message: `Key in English but missing in Vietnamese: ${key}`,
    });
  }

  for (const key of viKeys) {
    if (!enSet.has(key)) continue;

    const viValue = getValue(vi, key);
    const enValue = getValue(en, key);

    if (typeof viValue !== "string" || typeof enValue !== "string") continue;

    if (viValue.trim() === "") {
      errors.push({
        key,
        type: "empty_value",
        message: `Empty value in Vietnamese: ${key}`,
      });
    }

    if (enValue.trim() === "") {
      errors.push({
        key,
        type: "empty_value",
        message: `Empty value in English: ${key}`,
      });
    }

    const viInfo = extractICUInfo(viValue);
    if (viInfo.error) {
      errors.push({
        key,
        type: "icu_parse_error",
        message: `Vietnamese ICU parse error in ${key}: ${viInfo.error}`,
      });
    }

    const enInfo = extractICUInfo(enValue);
    if (enInfo.error) {
      errors.push({
        key,
        type: "icu_parse_error",
        message: `English ICU parse error in ${key}: ${enInfo.error}`,
      });
    }

    if (viInfo.error || enInfo.error) continue;

    const viVars = Array.from(viInfo.variables).sort();
    const enVars = Array.from(enInfo.variables).sort();

    if (JSON.stringify(viVars) !== JSON.stringify(enVars)) {
      errors.push({
        key,
        type: "icu_variable_mismatch",
        message: `ICU variable mismatch in ${key}`,
        details: {
          vietnamese: viVars,
          english: enVars,
        },
      });
    }

    compareBranchMaps(
      viInfo.plurals,
      enInfo.plurals,
      "plural",
      key,
      "Vietnamese",
      "English",
      errors,
    );
    compareBranchMaps(
      viInfo.selects,
      enInfo.selects,
      "select",
      key,
      "Vietnamese",
      "English",
      errors,
    );
  }

  return errors;
}
