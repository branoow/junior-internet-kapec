import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  // User Management
  users: defineTable({
    email: v.string(),
    name: v.optional(v.string()),
    username: v.optional(v.string()),
    location: v.optional(v.string()),
    passwordHash: v.optional(v.string()), // For simple auth
    avatar: v.optional(v.string()), // Storage ID
    coverImage: v.optional(v.string()), // Storage ID
    socialLinks: v.optional(v.array(v.object({
      platform: v.string(),
      url: v.string(),
      username: v.string()
    }))),
    role: v.union(
      v.literal("CREATOR"),
      v.literal("CUSTOMER"),
      v.literal("CLIPPER"),
      v.literal("ADMIN")
    ),
    bio: v.optional(v.string()),
    verified: v.optional(v.boolean()),
    
    // Stripe/Paddle integration
    stripeAccountId: v.optional(v.string()),
    stripeAccountStatus: v.optional(v.string()), // "NOT_CONNECTED", "PENDING", "ACTIVE"
    paddleCustomerId: v.optional(v.string()),
    
    // Metadata
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  // Feed posts (X-style)
  posts: defineTable({
    userId: v.id("users"),
    content: v.string(),
    mediaUrls: v.optional(v.array(v.string())), // storage IDs z uploadu, v listForFeed sa resolvujú na URL
    poll: v.optional(v.object({
      choices: v.array(v.object({
        text: v.string(),
        imageStorageId: v.optional(v.string()),
      })),
      durationDays: v.number(),
      durationHours: v.number(),
      durationMinutes: v.number(),
    })),
    scheduledAt: v.optional(v.number()), // timestamp – post sa zobrazí až po tomto čase
    productId: v.optional(v.id("products")), // ak je nastavené, post je zo store/skupiny – nezobrazovať v Home feede
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_created", ["createdAt"]),

  // Products & Services
  products: defineTable({
    userId: v.id("users"),
    
    title: v.string(),
    description: v.string(),
    price: v.number(),
    type: v.union(
      v.literal("DIGITAL_PRODUCT"),
      v.literal("COURSE"),
      v.literal("MEMBERSHIP"),
      v.literal("TEMPLATE"),
      v.literal("EBOOK"),
      v.literal("PRESET")
    ),
    category: v.string(),
    postTitle: v.optional(v.string()), // názov postu (pole Title); title = názov obchodu z Create
    thumbnail: v.optional(v.string()),
    files: v.optional(v.array(v.string())), // Storage IDs
    poll: v.optional(v.array(v.string())), // Poll options (titles)
    
    isActive: v.boolean(),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_category", ["category"])
    .index("by_active", ["isActive"]),

  services: defineTable({
    userId: v.id("users"),
    
    title: v.string(),
    description: v.string(),
    price: v.number(),
    duration: v.optional(v.number()), // in minutes
    category: v.string(),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_category", ["category"]),

  // Clipping System
  clipRequests: defineTable({
    userId: v.id("users"),
    
    title: v.string(),
    description: v.string(),
    platforms: v.array(
      v.union(
        v.literal("TIKTOK"),
        v.literal("YOUTUBE_SHORTS"),
        v.literal("INSTAGRAM_REELS"),
        v.literal("FACEBOOK_REELS")
      )
    ),
    budget: v.number(),
    deadline: v.number(), // timestamp
    
    requirements: v.object({
      style: v.optional(v.string()),
      targetAudience: v.optional(v.string()),
      callToAction: v.optional(v.string()),
      brandGuidelines: v.optional(v.string()),
    }),
    rawFootage: v.array(v.string()), // URLs or storage IDs
    
    status: v.union(
      v.literal("OPEN"),
      v.literal("IN_PROGRESS"),
      v.literal("REVIEW"),
      v.literal("COMPLETED"),
      v.literal("CANCELLED")
    ),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_deadline", ["deadline"]),

  clips: defineTable({
    requestId: v.id("clipRequests"),
    clipperId: v.id("users"),
    
    videoUrl: v.string(), // Storage ID
    thumbnail: v.optional(v.string()),
    duration: v.number(), // in seconds
    
    status: v.union(
      v.literal("SUBMITTED"),
      v.literal("APPROVED"),
      v.literal("REVISION_NEEDED"),
      v.literal("REJECTED")
    ),
    feedback: v.optional(v.string()),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_request", ["requestId"])
    .index("by_clipper", ["clipperId"])
    .index("by_status", ["status"]),

  // Content Rewards Campaigns (Clipping Home – My campaigns)
  campaigns: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.string(), // UGC, Clipping, Both
    category: v.string(),
    thumbnailStorageId: v.optional(v.string()),
    budget: v.number(), // in dollars (e.g. 500)
    platforms: v.array(v.string()), // instagram, tiktok, youtube, x
    rewardPer1kViews: v.number(),
    minPayout: v.number(),
    maxPayout: v.number(),
    requirements: v.array(v.string()),
    requireSpecificSounds: v.boolean(),
    requireApplication: v.boolean(),
    requireDemographicsScreenshot: v.boolean(),
    showOnDiscoverPage: v.boolean(),
    status: v.union(
      v.literal("ACTIVE"),
      v.literal("PENDING_BUDGET"),
      v.literal("ENDED")
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),

  // Orders & Transactions
  orders: defineTable({
    userId: v.id("users"),
    productId: v.optional(v.id("products")),
    
    amount: v.number(),
    status: v.union(
      v.literal("PENDING"),
      v.literal("COMPLETED"),
      v.literal("FAILED"),
      v.literal("REFUNDED")
    ),
    
    // Payment provider data
    stripePaymentIntentId: v.optional(v.string()),
    paddleTransactionId: v.optional(v.string()),
    
    // Platform fee
    platformFee: v.number(), // Your percentage
    creatorPayout: v.number(), // Amount going to creator
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_product", ["productId"])
    .index("by_status", ["status"]),

  // Reviews & Ratings
  reviews: defineTable({
    userId: v.id("users"),
    productId: v.optional(v.id("products")),
    serviceId: v.optional(v.id("services")),
    
    rating: v.number(), // 1-5
    comment: v.optional(v.string()),
    
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_product", ["productId"])
    .index("by_service", ["serviceId"]),

  // Subscriptions
  subscriptions: defineTable({
    userId: v.id("users"),
    creatorId: v.id("users"),
    
    tier: v.string(),
    price: v.number(),
    status: v.union(
      v.literal("ACTIVE"),
      v.literal("CANCELLED"),
      v.literal("EXPIRED")
    ),
    
    currentPeriodEnd: v.number(),
    
    // Payment provider subscription ID
    stripeSubscriptionId: v.optional(v.string()),
    paddleSubscriptionId: v.optional(v.string()),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_creator", ["creatorId"])
    .index("by_status", ["status"]),

  // Bookings (for services)
  bookings: defineTable({
    userId: v.id("users"),
    serviceId: v.id("services"),
    
    scheduledTime: v.number(),
    duration: v.number(),
    status: v.union(
      v.literal("PENDING"),
      v.literal("CONFIRMED"),
      v.literal("COMPLETED"),
      v.literal("CANCELLED")
    ),
    
    meetingLink: v.optional(v.string()),
    
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_service", ["serviceId"])
    .index("by_scheduled_time", ["scheduledTime"]),

  // Messages (for clip feedback, etc.)
  messages: defineTable({
    senderId: v.id("users"),
    receiverId: v.id("users"),
    clipRequestId: v.optional(v.id("clipRequests")),
    
    content: v.string(),
    read: v.boolean(),
    
    createdAt: v.number(),
  })
    .index("by_sender", ["senderId"])
    .index("by_receiver", ["receiverId"])
    .index("by_clip_request", ["clipRequestId"]),

  // Notifications
  notifications: defineTable({
    userId: v.id("users"),
    
    type: v.string(), // "NEW_SALE", "CLIP_SUBMITTED", "PAYMENT_RECEIVED", etc.
    title: v.string(),
    message: v.string(),
    link: v.optional(v.string()),
    
    read: v.boolean(),
    
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_read", ["read"]),

  // Payouts (tracking creator earnings)
  payouts: defineTable({
    creatorId: v.id("users"),
    
    amount: v.number(),
    status: v.union(
      v.literal("PENDING"),
      v.literal("PROCESSING"),
      v.literal("COMPLETED"),
      v.literal("FAILED")
    ),
    
    stripeTransferId: v.optional(v.string()),
    
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_creator", ["creatorId"])
    .index("by_status", ["status"]),

  // Platform štatistiky pre Create a business (real-time)
  platformStats: defineTable({
    madeByPeople: v.number(),   // celková suma vyplatená ľuďom (napr. v centoch alebo jednotkách)
    usersOnFlodly: v.number(),  // počet používateľov
    updatedAt: v.number(),
  }),
});
