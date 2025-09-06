import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("chat_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull(),
  avatar: text("avatar"),
  isOnline: boolean("is_online").default(false),
  lastSeen: timestamp("last_seen"),
  // User personalization fields
  favoriteStyles: text("favorite_styles").array(),
  communicationStyle: text("communication_style").default("standard"), // formal, casual, standard
  totalInteractions: integer("total_interactions").default(0),
});

export const messages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  userId: varchar("user_id").references(() => users.id),
  isAI: boolean("is_ai").default(false),
  timestamp: timestamp("timestamp").defaultNow(),
  isTyping: boolean("is_typing").default(false),
  chatType: text("chat_type").default("general"), // "general", "private", "design", or "wholesale"
  privateChatUserId: varchar("private_chat_user_id").references(() => users.id), // For private AI chats
  attachments: text("attachments").array(), // Array of file URLs/paths
  attachmentTypes: text("attachment_types").array(), // Array of file types (image, video, audio, document)
  attachmentNames: text("attachment_names").array(), // Array of original file names
  originalImageUrl: text("original_image_url"), // URL of original image if this is an edited version
  editPrompt: text("edit_prompt"), // The editing prompt used to create this version
});

export const conversationSummaries = pgTable("conversation_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chatType: text("chat_type").notNull(), // "general", "private", or "design"
  userId: varchar("user_id").references(() => users.id), // For private chats
  startMessageIndex: integer("start_message_index").notNull(), // Starting message number
  endMessageIndex: integer("end_message_index").notNull(), // Ending message number
  summary: text("summary").notNull(), // AI-generated summary
  messageCount: integer("message_count").notNull(), // Number of messages in this summary
  createdAt: timestamp("created_at").defaultNow(),
});

export const designModes = pgTable("design_modes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  mode: text("mode").notNull().default("concept"), // "concept", "prints"
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"), // pending, in_progress, on_review, completed, cancelled
  priority: text("priority").default("medium"), // low, medium, high, urgent
  assignedTo: varchar("assigned_to").references(() => users.id),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  relatedMessageId: varchar("related_message_id").references(() => messages.id), // Link to original message if created from chat
  chatType: text("chat_type").default("general"), // Which chat the task belongs to: "general", "private", or "design"
});

export const wholesaleClients = pgTable("wholesale_clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  businessType: text("business_type"), // retail, production, distribution, brand
  website: text("website"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  fullAddress: text("full_address"), // Точный адрес (не только регион)
  socialMedia: text("social_media").array(), // Array of social media links
  productCategories: text("product_categories").array(), // Array of product categories
  region: text("region"),
  companySize: text("company_size"), // small, medium, large
  estimatedVolume: text("estimated_volume"), // estimated order volumes
  priceSegment: text("price_segment"), // economy, medium, premium, luxury
  targetAudience: text("target_audience"), // детский/подростковый/взрослый, мужской/женский/унисекс
  foundingYear: integer("founding_year"), // Год основания
  storeCount: integer("store_count"), // Количество торговых точек
  salesChannels: text("sales_channels").array(), // online-only, offline-only, omnichannel
  revenue: text("revenue"), // Приблизительная выручка/оборот
  employeeCount: text("employee_count"), // Количество сотрудников
  status: text("status").default("potential"), // potential, active, partner, cold
  foundBy: text("found_by").default("AI"), // AI, manual
  sourceUrl: text("source_url"), // URL where info was extracted from
  aiTags: text("ai_tags").array(), // AI-generated tags for categorization
  notes: text("notes"), // Manual notes from managers
  lastContact: timestamp("last_contact"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  addedBy: varchar("added_by").references(() => users.id), // User who added this client
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  lastSeen: true,
  totalInteractions: true, // Auto-managed
}).extend({
  favoriteStyles: z.array(z.string()).optional(),
  communicationStyle: z.enum(["formal", "casual", "standard"]).optional(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
}).extend({
  attachments: z.array(z.string()).optional(),
  attachmentTypes: z.array(z.string()).optional(),
  attachmentNames: z.array(z.string()).optional(),
  originalImageUrl: z.string().optional(),
  editPrompt: z.string().optional(),
});

export const insertSummarySchema = createInsertSchema(conversationSummaries).omit({
  id: true,
  createdAt: true,
});

export const insertDesignModeSchema = createInsertSchema(designModes).omit({
  id: true,
  updatedAt: true,
}).extend({
  mode: z.enum(["concept", "prints"]),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  status: z.enum(["pending", "in_progress", "on_review", "completed", "cancelled"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().datetime().optional(),
});

export const insertWholesaleClientSchema = createInsertSchema(wholesaleClients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  businessType: z.enum(["retail", "production", "distribution", "brand"]).optional(),
  companySize: z.enum(["small", "medium", "large"]).optional(),
  priceSegment: z.enum(["economy", "medium", "premium", "luxury"]).optional(),
  status: z.enum(["potential", "active", "partner", "cold"]).optional(),
  foundBy: z.enum(["AI", "manual"]).optional(),
  socialMedia: z.array(z.string()).optional(),
  productCategories: z.array(z.string()).optional(),
  salesChannels: z.array(z.string()).optional(),
  aiTags: z.array(z.string()).optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertSummary = z.infer<typeof insertSummarySchema>;
export type ConversationSummary = typeof conversationSummaries.$inferSelect;
export type InsertDesignMode = z.infer<typeof insertDesignModeSchema>;
export type DesignMode = typeof designModes.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertWholesaleClient = z.infer<typeof insertWholesaleClientSchema>;
export type WholesaleClient = typeof wholesaleClients.$inferSelect;

export type MessageWithUser = Message & {
  user?: User;
};

export type TaskWithUsers = Task & {
  assignedToUser?: User;
  createdByUser?: User;
};

export type WholesaleClientWithUser = WholesaleClient & {
  addedByUser?: User;
};
