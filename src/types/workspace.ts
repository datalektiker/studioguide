export interface Workspace {
  id: string
  name: string
  logo_url?: string
  theme: 'system' | 'light' | 'dark'
  locale: 'sv' | 'en'
  created_at: string
  updated_at: string
}
