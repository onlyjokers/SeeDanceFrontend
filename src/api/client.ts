export const apiV1Prefix = "/api/v1" as const;

export const apiV1Paths = {
  config: apiV1Prefix + "/config",
  shellState: apiV1Prefix + "/shell-state",
  projects: apiV1Prefix + "/projects",
  generationTasks: apiV1Prefix + "/generation-tasks",
  uploadImages: apiV1Prefix + "/uploads/images",
  managerLogin: apiV1Prefix + "/manager/login",
  managerSettings: apiV1Prefix + "/manager/settings",
  managerUsage: apiV1Prefix + "/manager/usage",
  managerStorage: apiV1Prefix + "/manager/storage",
  managerGenerationTasks: apiV1Prefix + "/manager/generation-tasks",
} as const;

export interface PublicConfig {
  arkAPIKeyConfigured: boolean;
  arkVideoModel: string;
  arkBaseURL: string;
  imageHostURL: string;
  image2APIKeyConfigured: boolean;
  image2APIURL: string;
  image2Model: string;
  assetsCredentialsConfigured: boolean;
}

export interface PageResponse<T> {
  items: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface Project {
  id: string;
  name: string;
  deletedAt?: string;
}

export interface GenerationTask {
  id: string;
  mediaType?: "video" | "image";
  prompt: string;
  status: "queued" | "running" | "succeeded" | "failed";
  createdAt: string;
  updatedAt: string;
}

export interface APIClientOptions {
  baseURL?: string;
  managerToken?: string;
  fetcher?: typeof fetch;
}

export function createAPIClient(options: APIClientOptions = {}) {
  const baseURL = (options.baseURL ?? import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
  const fetcher = options.fetcher ?? fetch;

  async function request<T>(requestPath: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    if (options.managerToken) headers.set("x-sts-manager-token", options.managerToken);
    const response = await fetcher(baseURL + requestPath, { ...init, headers });
    const payload = await response.json().catch(() => undefined);
    if (!response.ok) {
      const message = payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : "API request failed (" + response.status + ")";
      throw new Error(message);
    }
    return payload as T;
  }

  return {
    request,
    getConfig: () => request<PublicConfig>(apiV1Paths.config),
    listProjects: () => request<Project[]>(apiV1Paths.projects),
    listGenerationTasks: () => request<PageResponse<GenerationTask>>(apiV1Paths.generationTasks),
  };
}
