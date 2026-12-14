import supabase from './supabase';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parse(res: Response) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError('Réponse serveur non valide.',res.status);
  }
}

// Share only concurrent reads of the account snapshot, scoped to the exact session.
// Never retain completed private responses or reuse reads across a mutation.
const universeReads = new Map<string, Promise<unknown>>();
let universeRevision = 0;
async function read(path: string, headers: Record<string,string>): Promise<unknown> {
  const res = await fetch(path, {headers, cache:'no-store'});
  const json = await parse(res);
  if (!res.ok) throw new ApiError(json.error || 'Impossible de charger les données.', res.status);
  return json;
}
export async function apiGet<T = unknown>(path: string): Promise<T> {
  const headers = await authHeaders();
  if (path !== '/api/universe' || !headers.Authorization) return await read(path,headers) as T;
  const key = `${universeRevision}:${headers.Authorization}`;
  let pending = universeReads.get(key);
  if (!pending) {
    pending = read(path,headers).finally(()=>{if(universeReads.get(key)===pending)universeReads.delete(key)});
    universeReads.set(key,pending);
  }
  return await pending as T;
}

export async function apiSend<T = unknown>(
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
): Promise<T> {
  universeRevision++;
  const res = await fetch(path, {
    method,
    cache:'no-store',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await parse(res);
  universeRevision++;
  if (!res.ok) throw new ApiError(json.error || 'La demande a échoué.', res.status);
  return json as T;
}

export async function uploadFile(file: File): Promise<string> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.readAsDataURL(file);
  });
  const result = await apiSend<{ url: string }>('/api/upload', 'POST', {
    fileName: file.name,
    fileBase64: base64,
    contentType: file.type,
  });
  return result.url;
}
