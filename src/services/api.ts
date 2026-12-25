import { ModelItem, ViewerConfig } from '../types/viewer.ts';

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (err) {
    return { status: 'offline', database: { connected: false, mode: 'Offline' } };
  }
}

export async function fetchModels(): Promise<ModelItem[]> {
  try {
    const res = await fetch('/api/models');
    const data = await res.json();
    if (data.success) {
      return data.data;
    }
    throw new Error(data.error || 'Failed to fetch models');
  } catch (err) {
    console.error('Error fetching models:', err);
    return [];
  }
}

export async function uploadModelFile(file: File): Promise<ModelItem> {
  const formData = new FormData();
  formData.append('model', file);

  const res = await fetch('/api/models/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Model upload failed');
  }

  return data.data;
}

export async function deleteModel(id: string): Promise<boolean> {
  const res = await fetch(`/api/models/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  return data.success;
}

export async function fetchSavedSettings(): Promise<ViewerConfig[]> {
  try {
    const res = await fetch('/api/settings');
    const data = await res.json();
    if (data.success) {
      return data.data;
    }
    throw new Error(data.error || 'Failed to load settings');
  } catch (err) {
    console.error('Error loading settings:', err);
    return [];
  }
}

export async function saveViewerConfig(config: ViewerConfig): Promise<ViewerConfig> {
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to save configuration');
  }

  return data.data;
}

export async function updateViewerConfig(id: string, config: Partial<ViewerConfig>): Promise<ViewerConfig> {
  const res = await fetch(`/api/settings/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to update configuration');
  }

  return data.data;
}

export async function deleteViewerConfig(id: string): Promise<boolean> {
  const res = await fetch(`/api/settings/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  return data.success;
}
