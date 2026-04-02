import { pgTable, text, boolean, integer, jsonb, timestamp, uuid } from 'drizzle-orm/pg-core'

export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  logo_url: text('logo_url'),
  theme: text('theme').notNull().default('system'),
  locale: text('locale').notNull().default('sv'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const credentials = pgTable('credentials', {
  credential_id: text('credential_id').primaryKey(),
  workspace_id: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  public_key: text('public_key').notNull(),
  counter: integer('counter').notNull().default(0),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey(),
  workspace_id: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  sharing_enabled: boolean('sharing_enabled').notNull().default(false),
  share_slug: text('share_slug').notNull().unique(),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const canvases = pgTable('canvases', {
  id: uuid('id').primaryKey(),
  project_id: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: text('name').notNull().default('Diagram 1'),
  nodes: jsonb('nodes').notNull().default([]),
  edges: jsonb('edges').notNull().default([]),
  signal_paths: jsonb('signal_paths').notNull().default([]),
  viewport: jsonb('viewport').notNull().default({ x: 0, y: 0, zoom: 1 }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const guide_sections = pgTable('guide_sections', {
  id: uuid('id').primaryKey(),
  project_id: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content_html: text('content_html').notNull().default(''),
  order: integer('order').notNull().default(0),
})

export const device_types = pgTable('device_types', {
  id: text('id').notNull(),
  project_id: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  data: jsonb('data').notNull(),
})

export const signal_types = pgTable('signal_types', {
  id: text('id').notNull(),
  project_id: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  data: jsonb('data').notNull(),
})
