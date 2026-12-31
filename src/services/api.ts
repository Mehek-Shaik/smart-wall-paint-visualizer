import { User, Color, Pattern, Project, AdminStats, RecentColor } from '../types';

const TOKEN_KEY = 'swpv_auth_token';
const USER_KEY = 'swpv_auth_user';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: (): User | null => {
    const u = localStorage.getItem(USER_KEY);
    if (!u) return null;
    try {
      return JSON.parse(u);
    } catch {
      return null;
    }
  },
  setSession: (token: string, user: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  setUser: (user: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clearSession: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: HeadersInit = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    (headers as any)['Content-Type'] = 'application/json';
  }

  if (token) {
    (headers as any)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'An error occurred during request');
  }

  return data.data;
}

export const api = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (userData: { name: string; email: string; password: string; role?: string }) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  logout: () =>
    request<{ message: string }>('/auth/logout', {
      method: 'POST',
    }),

  // Users
  getProfile: () => request<User>('/users/profile'),
  updateProfile: (data: { name?: string; email?: string; password?: string }) =>
    request<User>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  toggleFavoriteColor: (colorNameOrId: string) =>
    request<{ favoriteColors: string[] }>(`/users/favorites/colors/${encodeURIComponent(colorNameOrId)}`, {
      method: 'POST',
    }),
  toggleFavoritePattern: (patternId: string) =>
    request<{ favoritePatterns: string[] }>(`/users/favorites/patterns/${encodeURIComponent(patternId)}`, {
      method: 'POST',
    }),
  toggleFavoritePalette: (paletteId: string) =>
    request<{ favoritePalettes: string[] }>(`/users/favorites/palettes/${encodeURIComponent(paletteId)}`, {
      method: 'POST',
    }),
  toggleSavedCollection: (collectionId: string) =>
    request<{ savedCollections: string[] }>(`/users/favorites/collections/${encodeURIComponent(collectionId)}`, {
      method: 'POST',
    }),
  addRecentColor: (color: { name: string; hex: string; code?: string; rgb?: string; category?: string }) =>
    request<{ recentColors: RecentColor[] }>('/users/recent-colors', {
      method: 'POST',
      body: JSON.stringify(color),
    }),

  // Colors
  getColors: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString();
    return request<Color[]>(`/colors${qs ? `?${qs}` : ''}`);
  },

  // Patterns
  getPatterns: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString();
    return request<Pattern[]>(`/patterns${qs ? `?${qs}` : ''}`);
  },

  // Projects
  getProjects: () => request<Project[]>('/projects'),
  getProjectById: (id: string) => request<Project>(`/projects/${id}`),
  createProject: (project: Partial<Project>) =>
    request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    }),
  updateProject: (id: string, project: Partial<Project>) =>
    request<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    }),
  deleteProject: (id: string) =>
    request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE',
    }),
  duplicateProject: (id: string) =>
    request<Project>(`/projects/${id}/duplicate`, {
      method: 'POST',
    }),

  uploadRoomImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request<{ imageUrl: string; originalName: string }>('/upload', {
      method: 'POST',
      body: formData,
    });
  },

  // Admin
  getAdminStats: () => request<AdminStats>('/admin/stats'),
  getAllUsersAdmin: () => request<User[]>('/admin/users'),
  updateUserRoleAdmin: (userId: string, role: 'USER' | 'ADMIN') =>
    request<User>(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),
  deleteUserAdmin: (userId: string) =>
    request<{ message: string }>(`/admin/users/${userId}`, {
      method: 'DELETE',
    }),

  createColorAdmin: (color: Partial<Color>) =>
    request<Color>('/admin/colors', {
      method: 'POST',
      body: JSON.stringify(color),
    }),
  updateColorAdmin: (id: string, color: Partial<Color>) =>
    request<Color>(`/admin/colors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(color),
    }),
  deleteColorAdmin: (id: string) =>
    request<{ message: string }>(`/admin/colors/${id}`, {
      method: 'DELETE',
    }),

  createPatternAdmin: (pattern: Partial<Pattern>) =>
    request<Pattern>('/admin/patterns', {
      method: 'POST',
      body: JSON.stringify(pattern),
    }),
  updatePatternAdmin: (id: string, pattern: Partial<Pattern>) =>
    request<Pattern>(`/admin/patterns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(pattern),
    }),
  deletePatternAdmin: (id: string) =>
    request<{ message: string }>(`/admin/patterns/${id}`, {
      method: 'DELETE',
    }),

  getAllProjectsAdmin: () => request<Project[]>('/admin/projects'),
  deleteProjectAdmin: (id: string) =>
    request<{ message: string }>(`/admin/projects/${id}`, {
      method: 'DELETE',
    }),
};
