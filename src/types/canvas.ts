export interface Port {
  id: string
  name: string
  direction: 'input' | 'output' | 'bidirectional'
  signal_type?: string
}

export interface CanvasNode {
  id: string
  type: string
  position: { x: number; y: number }
  data: {
    label: string
    model?: string
    notes?: string
    ports?: Port[]
    custom_icon_svg?: string
  }
  width?: number
  height?: number
  parent_id?: string
}

export interface CanvasEdge {
  id: string
  source: string
  target: string
  source_port?: string
  target_port?: string
  data: {
    signal_type: string
    label?: string
    direction: 'forward' | 'backward' | 'both' | 'none'
    style: 'solid' | 'dashed'
    color?: string
    signal_paths: string[]
  }
}

export interface SignalPath {
  id: string
  name: string
  description?: string
  color?: string
}

export interface Canvas {
  id: string
  project_id: string
  name: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  signal_paths: SignalPath[]
  viewport: { x: number; y: number; zoom: number }
  created_at: string
  updated_at: string
}

export interface DeviceType {
  id: string
  name: string
  category: 'cameras' | 'audio' | 'video' | 'computers' | 'routing' | 'recording' | 'control' | 'other'
  icon: 'builtin' | 'lucide' | 'custom'
  icon_ref: string
  default_ports?: Port[]
  is_builtin: boolean
}

export interface SignalType {
  id: string
  name: string
  color: string
  style: 'solid' | 'dashed'
  default_direction: 'forward' | 'both' | 'none'
  is_builtin: boolean
}
