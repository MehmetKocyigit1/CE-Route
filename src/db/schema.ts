/**
 * CE-Route veri modeli (Drizzle + MySQL)
 *
 * İki tür tablo var:
 *  1) Katalog (herkes için ortak, repodaki içerik dosyalarından "seed" ile dolar):
 *     area → branch → topic (+ ön koşullar, kaynaklar, kontrol soruları)
 *  2) Kullanıcı verisi (her satırda user_id var, sorgular hep user_id ile filtrelenir):
 *     plan, plan_topic, topic_assessment, task, weekly_review, topic_review, review_log, api_key
 *  Hesap tabloları (user, session, account, verification) Better Auth'un beklediği yapıdadır.
 */
import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import {
  POPULARITY,
  LEVELS,
  RESOURCE_TYPES,
  GOALS,
  PLAN_STATUS,
  PLAN_TOPIC_STATUS,
  TASK_STATUS,
  TASK_SOURCE,
  AI_PROVIDERS,
  REVIEW_STATUS,
} from "@/lib/constants";

export {
  POPULARITY,
  LEVELS,
  RESOURCE_TYPES,
  GOALS,
  PLAN_STATUS,
  PLAN_TOPIC_STATUS,
  TASK_STATUS,
  TASK_SOURCE,
  AI_PROVIDERS,
  REVIEW_STATUS,
};

const id = (name = "id") => varchar(name, { length: 36 });
const createdAt = () => timestamp("created_at").notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at").notNull().defaultNow().onUpdateNow();

/* ------------------------------------------------------------------ */
/* Hesap (Better Auth)                                                 */
/* ------------------------------------------------------------------ */

export const user = mysqlTable("user", {
  id: id().primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** Profil: saat dilimi ("bugün" buna göre hesaplanır) */
  timezone: varchar("timezone", { length: 64 }).notNull().default("Europe/Istanbul"),
  /** Profil: haftanın ilk günü (0 = Pazartesi, 6 = Pazar) */
  weekStartsOn: int("week_starts_on").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = mysqlTable(
  "session",
  {
    id: id().primaryKey(),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = mysqlTable(
  "account",
  {
    id: id().primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { fsp: 3 }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { fsp: 3 }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = mysqlTable(
  "verification",
  {
    id: id().primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/* ------------------------------------------------------------------ */
/* Katalog: alan → dal → konu                                          */
/* ------------------------------------------------------------------ */

export const area = mysqlTable("area", {
  id: varchar("id", { length: 64 }).primaryKey(), // ör. "yapay-zeka"
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  sortOrder: int("sort_order").notNull().default(0),
});


export const branch = mysqlTable(
  "branch",
  {
    id: varchar("id", { length: 64 }).primaryKey(), // ör. "yz-ajanlari"
    areaId: varchar("area_id", { length: 64 })
      .notNull()
      .references(() => area.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    shortDescription: text("short_description").notNull(),
    popularity: mysqlEnum("popularity", POPULARITY).notNull().default("populer"),
    /** Konu listesi detaylı hazırlandı mı? Hazır olmayan dallar "yakında" görünür. */
    isReady: boolean("is_ready").notNull().default(false),
    sortOrder: int("sort_order").notNull().default(0),
  },
  (t) => [index("branch_area_idx").on(t.areaId)],
);


export const topic = mysqlTable(
  "topic",
  {
    id: varchar("id", { length: 120 }).primaryKey(), // ör. "yz-ajanlari.arac-kullanimi"
    branchId: varchar("branch_id", { length: 64 })
      .notNull()
      .references(() => branch.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    level: mysqlEnum("level", LEVELS).notNull(),
    /** Tahmini çalışma süresi (saat) */
    estimatedHours: int("estimated_hours").notNull(),
    /** İsteğe bağlı konular hedef "temel" ise plana girmez. */
    isOptional: boolean("is_optional").notNull().default(false),
    /** Konunun içindeki alt adımlar; görevlere bölmede kullanılır. */
    subtasks: json("subtasks").$type<string[]>().notNull(),
    sortOrder: int("sort_order").notNull().default(0),
  },
  (t) => [index("topic_branch_idx").on(t.branchId)],
);

export const topicPrerequisite = mysqlTable(
  "topic_prerequisite",
  {
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    prerequisiteId: varchar("prerequisite_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.topicId, t.prerequisiteId] })],
);


export const topicResource = mysqlTable(
  "topic_resource",
  {
    id: int("id").autoincrement().primaryKey(),
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    url: varchar("url", { length: 500 }).notNull(),
    type: mysqlEnum("type", RESOURCE_TYPES).notNull(),
  },
  (t) => [index("resource_topic_idx").on(t.topicId)],
);

/** Seviye tespitinde "rahatım" denen konular için kontrol soruları */
export const checkQuestion = mysqlTable(
  "check_question",
  {
    id: int("id").autoincrement().primaryKey(),
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    options: json("options").$type<string[]>().notNull(),
    correctIndex: int("correct_index").notNull(),
    explanation: text("explanation"),
  },
  (t) => [index("question_topic_idx").on(t.topicId)],
);

/* ------------------------------------------------------------------ */
/* Kullanıcı verisi                                                    */
/* ------------------------------------------------------------------ */


/** Kullanıcının bir dal için yol haritası (bir kullanıcının birden çok planı olabilir) */
export const plan = mysqlTable(
  "plan",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    branchId: varchar("branch_id", { length: 64 })
      .notNull()
      .references(() => branch.id),
    goal: mysqlEnum("goal", GOALS).notNull(),
    /** Haftada ayrılabilecek saat */
    weeklyHours: int("weekly_hours").notNull(),
    /** Hangi günler çalışılacak (0=Pzt ... 6=Paz) */
    studyDays: json("study_days").$type<number[]>().notNull(),
    startDate: date("start_date", { mode: "string" }).notNull(),
    status: mysqlEnum("status", PLAN_STATUS).notNull().default("aktif"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("plan_user_idx").on(t.userId, t.status)],
);

/** Öz değerlendirme: 0 = hiç bilmiyorum, 1 = biraz, 2 = rahatım, 3 = çok iyi */
export const topicAssessment = mysqlTable(
  "topic_assessment",
  {
    planId: id("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "cascade" }),
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    selfLevel: int("self_level").notNull(),
    /** Kontrol sorularından kaç tanesi doğru (soru sorulmadıysa null) */
    quizCorrect: int("quiz_correct"),
    quizTotal: int("quiz_total"),
    /** Sonuç: bu konu biliniyor sayılıyor mu */
    isKnown: boolean("is_known").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.planId, t.topicId] })],
);


/** Plana giren konular ve sıraları (kurallarla sıralanır, YZ bu liste içinde oynayabilir) */
export const planTopic = mysqlTable(
  "plan_topic",
  {
    id: int("id").autoincrement().primaryKey(),
    planId: id("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "cascade" }),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id),
    position: int("position").notNull(),
    status: mysqlEnum("status", PLAN_TOPIC_STATUS).notNull().default("bekliyor"),
    plannedHours: int("planned_hours").notNull(),
  },
  (t) => [
    uniqueIndex("plan_topic_unique").on(t.planId, t.topicId),
    index("plan_topic_user_idx").on(t.userId),
  ],
);


export const task = mysqlTable(
  "task",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planId: id("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "cascade" }),
    planTopicId: int("plan_topic_id").references(() => planTopic.id, {
      onDelete: "set null",
    }),
    /** Konunun kaçıncı alt adımı (plandan gelen görevlerde) */
    subtaskIndex: int("subtask_index"),
    title: varchar("title", { length: 255 }).notNull(),
    notes: text("notes"),
    /** Görevin ait olduğu haftanın pazartesisi */
    weekStart: date("week_start", { mode: "string" }).notNull(),
    /** Planlanan gün */
    dueDate: date("due_date", { mode: "string" }).notNull(),
    estimatedMinutes: int("estimated_minutes").notNull(),
    status: mysqlEnum("status", TASK_STATUS).notNull().default("yapilacak"),
    source: mysqlEnum("source", TASK_SOURCE).notNull().default("plan"),
    /** Kaç kez ertelendi (haftalık özette gösterilir) */
    postponeCount: int("postpone_count").notNull().default(0),
    /** Odak sayacıyla ölçülen gerçek süre (dakika, toplam). Ölçülmediyse null. */
    actualMinutes: int("actual_minutes"),
    /** Sayaç çalışıyorsa başladığı an */
    timerStartedAt: timestamp("timer_started_at", { fsp: 3 }),
    completedAt: timestamp("completed_at", { fsp: 3 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("task_user_week_idx").on(t.userId, t.weekStart),
    index("task_plan_idx").on(t.planId),
  ],
);

/** Haftalık kontrol: hafta kapanınca özet kaydı */
export const weeklyReview = mysqlTable(
  "weekly_review",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planId: id("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "cascade" }),
    weekStart: date("week_start", { mode: "string" }).notNull(),
    tasksTotal: int("tasks_total").notNull(),
    tasksDone: int("tasks_done").notNull(),
    minutesDone: int("minutes_done").notNull(),
    /** Kullanıcının kendi notu (nasıl geçti) */
    note: text("note"),
    /** Plan güncellemesinde ne değişti (özet metin) */
    adjustment: text("adjustment"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("review_plan_week_unique").on(t.planId, t.weekStart)],
);


/**
 * Aralıklı tekrar: biten her plan konusu için bir tekrar kaydı. Konunun kontrol soruları
 * 1, 3, 7, 21, 60 gün aralıkla sorulur (kurallar: src/lib/review.ts).
 */
export const topicReview = mysqlTable(
  "topic_review",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    planId: id("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "cascade" }),
    planTopicId: int("plan_topic_id")
      .notNull()
      .references(() => planTopic.id, { onDelete: "cascade" }),
    topicId: varchar("topic_id", { length: 120 })
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    /** Kaçıncı aralıkta (0 = ilk tekrar, 1 gün sonra) */
    step: int("step").notNull().default(0),
    dueDate: date("due_date", { mode: "string" }).notNull(),
    status: mysqlEnum("status", REVIEW_STATUS).notNull().default("aktif"),
    reviewCount: int("review_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("topic_review_plan_topic").on(t.planTopicId),
    index("topic_review_user_due_idx").on(t.userId, t.status, t.dueDate),
  ],
);

/** Her tekrar cevabının kaydı (seri ve ısı haritası için de kullanılır) */
export const reviewLog = mysqlTable(
  "review_log",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    reviewId: id("review_id")
      .notNull()
      .references(() => topicReview.id, { onDelete: "cascade" }),
    reviewedOn: date("reviewed_on", { mode: "string" }).notNull(),
    correct: int("correct").notNull(),
    total: int("total").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("review_log_user_day_idx").on(t.userId, t.reviewedOn)],
);

/** Kullanıcının kendi YZ API anahtarı (şifrelenmiş saklanır) */
export const apiKey = mysqlTable(
  "api_key",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    provider: mysqlEnum("provider", AI_PROVIDERS).notNull(),
    /** AES-256-GCM ile şifreli anahtar (base64: iv.tag.veri) */
    encryptedKey: text("encrypted_key").notNull(),
    /** Ekranda göstermek için son 4 karakter */
    lastFour: varchar("last_four", { length: 4 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("api_key_user_provider").on(t.userId, t.provider)],
);

/** Yerel MCP için kişisel erişim anahtarı. Anahtarın kendisi değil, SHA-256 özeti saklanır. */
export const accessToken = mysqlTable(
  "access_token",
  {
    id: id().primaryKey(),
    userId: id("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    /** Ekranda tanımak için ilk karakterler (ör. "cer_ab12") */
    prefix: varchar("prefix", { length: 12 }).notNull(),
    lastUsedAt: timestamp("last_used_at"),
    createdAt: createdAt(),
  },
  (t) => [index("access_token_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Uzak MCP için OAuth 2.1 sağlayıcı tabloları (Better Auth mcp + jwt eklentileri).        */
/* `npx auth generate` çıktısından alındı; client_id URL olabildiği için 255 karakter.     */
/* ------------------------------------------------------------------ */

export const jwks = mysqlTable("jwks", {
  id: varchar("id", { length: 36 }).primaryKey(),
  publicKey: text("public_key").notNull(),
  privateKey: text("private_key").notNull(),
  createdAt: timestamp("created_at", { fsp: 3 }).notNull(),
  expiresAt: timestamp("expires_at", { fsp: 3 }),
  alg: text("alg"),
  crv: text("crv"),
});

export const oauthClient = mysqlTable(
  "oauth_client",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    clientId: varchar("client_id", { length: 255 }).notNull().unique(),
    clientSecret: text("client_secret"),
    clientDiscoveryId: text("client_discovery_id"),
    disabled: boolean("disabled").default(false),
    skipConsent: boolean("skip_consent"),
    enableEndSession: boolean("enable_end_session"),
    subjectType: text("subject_type"),
    scopes: json("scopes"),
    clientCredentialsScopes: json("client_credentials_scopes"),
    userId: varchar("user_id", { length: 36 }).references(() => user.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at", { fsp: 3 }),
    updatedAt: timestamp("updated_at", { fsp: 3 }),
    name: text("name"),
    uri: text("uri"),
    icon: text("icon"),
    contacts: json("contacts"),
    tos: text("tos"),
    policy: text("policy"),
    softwareId: text("software_id"),
    softwareVersion: text("software_version"),
    softwareStatement: text("software_statement"),
    redirectUris: json("redirect_uris").notNull(),
    postLogoutRedirectUris: json("post_logout_redirect_uris"),
    backchannelLogoutUri: text("backchannel_logout_uri"),
    backchannelLogoutSessionRequired: boolean(
      "backchannel_logout_session_required",
    ),
    tokenEndpointAuthMethod: text("token_endpoint_auth_method"),
    applicationType: text("application_type"),
    jwks: text("jwks"),
    jwksUri: text("jwks_uri"),
    grantTypes: json("grant_types"),
    responseTypes: json("response_types"),
    requirePKCE: boolean("require_pkce"),
    dpopBoundAccessTokens: boolean("dpop_bound_access_tokens").default(false),
    referenceId: text("reference_id"),
    metadata: json("metadata"),
  },
  (table) => [index("oauthClient_userId_idx").on(table.userId)],
);

export const oauthResource = mysqlTable("oauth_resource", {
  id: varchar("id", { length: 36 }).primaryKey(),
  identifier: varchar("identifier", { length: 255 }).notNull().unique(),
  name: text("name").notNull(),
  accessTokenTtl: int("access_token_ttl"),
  refreshTokenTtl: int("refresh_token_ttl"),
  signingAlgorithm: text("signing_algorithm"),
  signingKeyId: text("signing_key_id"),
  allowedScopes: json("allowed_scopes"),
  customClaims: json("custom_claims"),
  dpopBoundAccessTokensRequired: boolean(
    "dpop_bound_access_tokens_required",
  ).default(false),
  disabled: boolean("disabled").default(false),
  createdAt: timestamp("created_at", { fsp: 3 }),
  updatedAt: timestamp("updated_at", { fsp: 3 }),
  policyVersion: int("policy_version").default(1),
  metadata: json("metadata"),
});

export const oauthClientResource = mysqlTable(
  "oauth_client_resource",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    clientId: varchar("client_id", { length: 255 })
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    resourceId: varchar("resource_id", { length: 255 })
      .notNull()
      .references(() => oauthResource.identifier, { onDelete: "cascade" }),
    metadata: json("metadata"),
    createdAt: timestamp("created_at", { fsp: 3 }),
  },
  (table) => [
    uniqueIndex("oauthClientResource_clientId_resourceId_uidx").on(
      table.clientId,
      table.resourceId,
    ),
    index("oauthClientResource_clientId_idx").on(table.clientId),
    index("oauthClientResource_resourceId_idx").on(table.resourceId),
  ],
);

export const oauthRefreshToken = mysqlTable(
  "oauth_refresh_token",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    clientId: varchar("client_id", { length: 255 })
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    sessionId: varchar("session_id", { length: 36 }).references(
      () => session.id,
      { onDelete: "set null" },
    ),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    referenceId: text("reference_id"),
    authorizationCodeId: varchar("authorization_code_id", { length: 255 }),
    resources: json("resources"),
    requestedUserInfoClaims: json("requested_user_info_claims"),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    createdAt: timestamp("created_at", { fsp: 3 }).notNull(),
    revoked: timestamp("revoked", { fsp: 3 }),
    rotatedAt: timestamp("rotated_at", { fsp: 3 }),
    rotationReplayResponse: text("rotation_replay_response"),
    rotationReplayExpiresAt: timestamp("rotation_replay_expires_at", {
      fsp: 3,
    }),
    authTime: timestamp("auth_time", { fsp: 3 }),
    confirmation: json("confirmation"),
    scopes: json("scopes").notNull(),
  },
  (table) => [
    index("oauthRefreshToken_clientId_idx").on(table.clientId),
    index("oauthRefreshToken_sessionId_idx").on(table.sessionId),
    index("oauthRefreshToken_userId_idx").on(table.userId),
    index("oauthRefreshToken_authorizationCodeId_idx").on(
      table.authorizationCodeId,
    ),
  ],
);

export const oauthAccessToken = mysqlTable(
  "oauth_access_token",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    token: varchar("token", { length: 255 }).notNull().unique(),
    clientId: varchar("client_id", { length: 255 })
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    sessionId: varchar("session_id", { length: 36 }).references(
      () => session.id,
      { onDelete: "set null" },
    ),
    userId: varchar("user_id", { length: 36 }).references(() => user.id, {
      onDelete: "cascade",
    }),
    referenceId: text("reference_id"),
    authorizationCodeId: varchar("authorization_code_id", { length: 255 }),
    resources: json("resources"),
    requestedUserInfoClaims: json("requested_user_info_claims"),
    refreshId: varchar("refresh_id", { length: 36 }).references(
      () => oauthRefreshToken.id,
      { onDelete: "cascade" },
    ),
    expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
    createdAt: timestamp("created_at", { fsp: 3 }).notNull(),
    revoked: timestamp("revoked", { fsp: 3 }),
    confirmation: json("confirmation"),
    scopes: json("scopes").notNull(),
  },
  (table) => [
    index("oauthAccessToken_clientId_idx").on(table.clientId),
    index("oauthAccessToken_sessionId_idx").on(table.sessionId),
    index("oauthAccessToken_userId_idx").on(table.userId),
    index("oauthAccessToken_authorizationCodeId_idx").on(
      table.authorizationCodeId,
    ),
    index("oauthAccessToken_refreshId_idx").on(table.refreshId),
  ],
);

export const oauthConsent = mysqlTable(
  "oauth_consent",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    clientId: varchar("client_id", { length: 255 })
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    userId: varchar("user_id", { length: 36 }).references(() => user.id, {
      onDelete: "cascade",
    }),
    referenceId: text("reference_id"),
    resources: json("resources"),
    requestedUserInfoClaims: json("requested_user_info_claims"),
    scopes: json("scopes").notNull(),
    createdAt: timestamp("created_at", { fsp: 3 }).notNull(),
    updatedAt: timestamp("updated_at", { fsp: 3 }).notNull(),
  },
  (table) => [
    index("oauthConsent_clientId_idx").on(table.clientId),
    index("oauthConsent_userId_idx").on(table.userId),
  ],
);

export const oauthClientAssertion = mysqlTable("oauth_client_assertion", {
  id: varchar("id", { length: 36 }).primaryKey(),
  expiresAt: timestamp("expires_at", { fsp: 3 }).notNull(),
});

/* ------------------------------------------------------------------ */
/* İlişkiler                                                           */
/* ------------------------------------------------------------------ */

export const areaRelations = relations(area, ({ many }) => ({
  branches: many(branch),
}));
export const branchRelations = relations(branch, ({ one, many }) => ({
  area: one(area, { fields: [branch.areaId], references: [area.id] }),
  topics: many(topic),
}));
export const topicRelations = relations(topic, ({ one, many }) => ({
  branch: one(branch, { fields: [topic.branchId], references: [branch.id] }),
  resources: many(topicResource),
  questions: many(checkQuestion),
  prerequisites: many(topicPrerequisite, { relationName: "topic" }),
}));
export const topicPrerequisiteRelations = relations(topicPrerequisite, ({ one }) => ({
  topic: one(topic, {
    fields: [topicPrerequisite.topicId],
    references: [topic.id],
    relationName: "topic",
  }),
  prerequisite: one(topic, {
    fields: [topicPrerequisite.prerequisiteId],
    references: [topic.id],
  }),
}));
export const topicResourceRelations = relations(topicResource, ({ one }) => ({
  topic: one(topic, { fields: [topicResource.topicId], references: [topic.id] }),
}));
export const checkQuestionRelations = relations(checkQuestion, ({ one }) => ({
  topic: one(topic, { fields: [checkQuestion.topicId], references: [topic.id] }),
}));
export const planRelations = relations(plan, ({ one, many }) => ({
  user: one(user, { fields: [plan.userId], references: [user.id] }),
  branch: one(branch, { fields: [plan.branchId], references: [branch.id] }),
  topics: many(planTopic),
  tasks: many(task),
  reviews: many(weeklyReview),
  assessments: many(topicAssessment),
}));
export const planTopicRelations = relations(planTopic, ({ one, many }) => ({
  plan: one(plan, { fields: [planTopic.planId], references: [plan.id] }),
  topic: one(topic, { fields: [planTopic.topicId], references: [topic.id] }),
  tasks: many(task),
}));
export const topicAssessmentRelations = relations(topicAssessment, ({ one }) => ({
  plan: one(plan, { fields: [topicAssessment.planId], references: [plan.id] }),
  topic: one(topic, { fields: [topicAssessment.topicId], references: [topic.id] }),
}));
export const taskRelations = relations(task, ({ one }) => ({
  plan: one(plan, { fields: [task.planId], references: [plan.id] }),
  planTopic: one(planTopic, { fields: [task.planTopicId], references: [planTopic.id] }),
}));
export const topicReviewRelations = relations(topicReview, ({ one, many }) => ({
  plan: one(plan, { fields: [topicReview.planId], references: [plan.id] }),
  planTopic: one(planTopic, { fields: [topicReview.planTopicId], references: [planTopic.id] }),
  topic: one(topic, { fields: [topicReview.topicId], references: [topic.id] }),
  logs: many(reviewLog),
}));
export const reviewLogRelations = relations(reviewLog, ({ one }) => ({
  review: one(topicReview, { fields: [reviewLog.reviewId], references: [topicReview.id] }),
}));
export const weeklyReviewRelations = relations(weeklyReview, ({ one }) => ({
  plan: one(plan, { fields: [weeklyReview.planId], references: [plan.id] }),
}));
