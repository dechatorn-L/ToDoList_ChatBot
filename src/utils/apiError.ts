import { Language, MESSAGES } from '../i18n/messages';

/** Says what went wrong and what to do about it, then quotes the provider's own message. */
export function describeApiError(
  provider: string,
  status: number,
  detail: string | undefined,
  language: Language
): string {
  const { apiErrors } = MESSAGES[language];
  let summary = apiErrors.other(provider, status);
  if (status === 401 || status === 403 || (status === 400 && /api.?key/i.test(detail ?? ''))) {
    summary = apiErrors.badKey;
  } else if (status === 404) summary = apiErrors.noModel;
  else if (status === 429) summary = apiErrors.tooMany;
  else if (status >= 500) summary = apiErrors.down(provider);

  return detail ? `${summary} (${detail})` : summary;
}

/** fetch + JSON that fails with a readable message in the interface language. */
export async function requestJson(
  provider: string,
  language: Language,
  url: string,
  init?: RequestInit
): Promise<any> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error(MESSAGES[language].apiErrors.offline);
  }
  // Gateways can answer with HTML, so a body that isn't JSON must not hide the status.
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(describeApiError(provider, res.status, data?.error?.message, language));
  }
  return data ?? {};
}
