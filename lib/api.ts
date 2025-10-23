export async function fetchAPI(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const baseUrl = "http://localhost:5000"; // your backend

  const res = await fetch(`${baseUrl}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API Error (${res.status}): ${text}`);
  }

  try {
    return await res.json();
  } catch {
    return null;
  }
}
