/** Per-app identity. Every storage key and the database name derive from this. */
export const APP_CONFIG = {
  name: 'Factly',
  storagePrefix: 'did-you-know',
  databaseName: 'did-you-know.db',
  accent: {
    light: '#7C3AED',
    lightSoft: '#EDE9FE',
    dark: '#C4B5FD',
    darkSoft: '#261B45',
  },
} as const;
