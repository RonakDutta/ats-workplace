import { analyzeResume, errorMessage, rescoreCandidate } from "../services/api";
import { displayName } from "./candidates";
import { getApiKey, getStrictness } from "./settings";

const options = () => ({ apiKey: getApiKey(), strictness: getStrictness() });

/**
 * Both functions go one resume at a time. That makes real progress possible,
 * and one resume that fails does not stop the rest. They return how many were
 * scored and, for the others, why not.
 */
export async function scoreFiles(roleId, files, { onProgress, onScored }) {
  const failed = [];

  for (const [index, file] of files.entries()) {
    onProgress({ done: index, total: files.length, label: file.name });
    try {
      const result = await analyzeResume(roleId, file, options());
      result.candidates.forEach((candidate) => onScored?.(candidate, file));
      failed.push(...result.failed.map(({ reason }) => ({ name: file.name, reason })));
    } catch (error) {
      failed.push({ name: file.name, reason: errorMessage(error) });
    }
  }
  return { scored: files.length - failed.length, failed };
}

export async function rescoreAll(candidates, { onProgress, onScored }) {
  const failed = [];

  for (const [index, candidate] of candidates.entries()) {
    const name = displayName(candidate);
    onProgress({ done: index, total: candidates.length, label: name });
    try {
      onScored(await rescoreCandidate(candidate.id, options()));
    } catch (error) {
      failed.push({ name, reason: errorMessage(error) });
    }
  }
  return { scored: candidates.length - failed.length, failed };
}
