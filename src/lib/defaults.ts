import type { DeviceType, SignalType } from '@/types/canvas'

export const DEFAULT_SIGNAL_TYPES: SignalType[] = [
  { id: 'hdmi', name: 'HDMI', color: '#D85A30', style: 'solid', default_direction: 'forward', is_builtin: true },
  { id: 'sdi', name: 'SDI', color: '#185FA5', style: 'solid', default_direction: 'forward', is_builtin: true },
  { id: 'ethernet', name: 'Ethernet', color: '#1D9E75', style: 'solid', default_direction: 'both', is_builtin: true },
  { id: 'usb', name: 'USB', color: '#7F77DD', style: 'solid', default_direction: 'forward', is_builtin: true },
  { id: 'xlr', name: 'XLR / Analog ljud', color: '#D4537E', style: 'solid', default_direction: 'forward', is_builtin: true },
  { id: 'dante', name: 'Dante / AES67', color: '#0F6E56', style: 'solid', default_direction: 'both', is_builtin: true },
  { id: 'control', name: 'Styrning / WiFi', color: '#9c9a92', style: 'dashed', default_direction: 'both', is_builtin: true },
  { id: 'fiber', name: 'Optisk fiber', color: '#BA7517', style: 'solid', default_direction: 'forward', is_builtin: true },
]

export const DEFAULT_DEVICE_TYPES: DeviceType[] = [
  // Kameror
  { id: 'ptz-camera', name: 'PTZ-kamera', category: 'cameras', icon: 'builtin', icon_ref: 'PtzCamera', is_builtin: true },
  { id: 'studio-camera', name: 'Studiokamera', category: 'cameras', icon: 'builtin', icon_ref: 'StudioCamera', is_builtin: true },
  { id: 'action-camera', name: 'Actionkamera', category: 'cameras', icon: 'builtin', icon_ref: 'ActionCamera', is_builtin: true },
  // Ljud
  { id: 'microphone-lav', name: 'Mikrofon (mygg)', category: 'audio', icon: 'builtin', icon_ref: 'Microphone', is_builtin: true },
  { id: 'microphone-hand', name: 'Mikrofon (hand)', category: 'audio', icon: 'builtin', icon_ref: 'Microphone', is_builtin: true },
  { id: 'audio-mixer', name: 'Ljudmixer', category: 'audio', icon: 'builtin', icon_ref: 'AudioMixer', is_builtin: true },
  { id: 'wireless-receiver', name: 'Trådlös mottagare', category: 'audio', icon: 'lucide', icon_ref: 'Radio', is_builtin: true },
  { id: 'speaker', name: 'Högtalare', category: 'audio', icon: 'builtin', icon_ref: 'Speaker', is_builtin: true },
  // Bild
  { id: 'monitor', name: 'Monitor / Display', category: 'video', icon: 'builtin', icon_ref: 'Monitor', is_builtin: true },
  { id: 'projector', name: 'Projektor', category: 'video', icon: 'lucide', icon_ref: 'Projector', is_builtin: true },
  // Datorer
  { id: 'desktop-pc', name: 'Stationär PC', category: 'computers', icon: 'builtin', icon_ref: 'DesktopPc', is_builtin: true },
  { id: 'laptop', name: 'Laptop', category: 'computers', icon: 'lucide', icon_ref: 'Laptop', is_builtin: true },
  { id: 'server', name: 'Server', category: 'computers', icon: 'lucide', icon_ref: 'Server', is_builtin: true },
  // Routing/switching
  { id: 'video-mixer', name: 'Videomixer', category: 'routing', icon: 'builtin', icon_ref: 'VideoMixer', is_builtin: true },
  { id: 'hdmi-switch', name: 'HDMI-switch', category: 'routing', icon: 'lucide', icon_ref: 'ArrowLeftRight', is_builtin: true },
  { id: 'network-switch', name: 'Nätverksswitch', category: 'routing', icon: 'lucide', icon_ref: 'Network', is_builtin: true },
  // Inspelning/streaming
  { id: 'ssd', name: 'SSD / Hårddisk', category: 'recording', icon: 'builtin', icon_ref: 'Ssd', is_builtin: true },
  { id: 'streaming-dest', name: 'Streamingdestination', category: 'recording', icon: 'lucide', icon_ref: 'Cloud', is_builtin: true },
  // Kontroll
  { id: 'stream-deck', name: 'Stream Deck', category: 'control', icon: 'builtin', icon_ref: 'StreamDeck', is_builtin: true },
  { id: 'tablet', name: 'Surfplatta / iPad', category: 'control', icon: 'builtin', icon_ref: 'Tablet', is_builtin: true },
  { id: 'remote-control', name: 'Fjärrkontroll', category: 'control', icon: 'lucide', icon_ref: 'Gamepad2', is_builtin: true },
  // Övrigt
  { id: 'generic', name: 'Generisk enhet', category: 'other', icon: 'lucide', icon_ref: 'Box', is_builtin: true },
]

export const DEVICE_CATEGORY_LABELS: Record<string, string> = {
  cameras: 'Kameror',
  audio: 'Ljud',
  video: 'Bild',
  computers: 'Datorer',
  routing: 'Routing / Switching',
  recording: 'Inspelning / Streaming',
  control: 'Kontroll',
  other: 'Övrigt',
}
