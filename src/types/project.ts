export interface Project {
  id: string
  workspace_id: string
  name: string
  description?: string
  sharing_enabled: boolean
  share_slug: string
  created_at: string
  updated_at: string
}
