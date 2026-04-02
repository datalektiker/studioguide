export interface StoredCredential {
  credential_id: string
  public_key: string
  counter: number
  created_at: string
}

export interface SessionPayload {
  workspace_id: string
  iat: number
  exp: number
}
