export const notificationEngineProblem = {
  id: "notification-engine",
  title: "Design a Multi-Channel Notification Engine",
  category: "Observer & Message Routing",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior Backend",
  timeMinutes: 45,
  interviewer: {
    name: "Siddharth Nair",
    title: "Staff Platform Engineer",
    company: "AlertWave",
    avatar: "👨‍💼",
    openingMessage:
      "Hi! Today we are designing a scalable, multi-channel notification engine. We want to publish notification events and deliver them across Email, SMS, and Push channels with retry policies, rate limiting, and priority queues."
  },
  brief:
    "Design a multi-channel notification system. The system receives events (e.g. Order Placed, OTP, Marketing Blast) and delivers notifications across multiple providers (Twilio SMS, SendGrid Email, Firebase Push). It must support user channel preferences, message templating, retry mechanisms with exponential backoff, and rate limiting.",

  clarificationQA: [
    {
      q: "What notification channels should be supported?",
      a: "Email, SMS, and Mobile Push Notifications."
    },
    {
      q: "How are notifications triggered and routed?",
      a: "Use the Observer / Pub-Sub pattern. Multiple service publishers trigger events, and Channel Handlers process and route them based on user opt-in preferences."
    },
    {
      q: "What happens if a third-party gateway fails (e.g. SendGrid down)?",
      a: "Implement a Retry Strategy with exponential backoff and fallback provider routing."
    }
  ],

  defaultRequirements: {
    functional: [
      "Send notifications over Email, SMS, and Push channels",
      "Dynamic message templating with variable substitution",
      "User channel subscription preferences (e.g. Email: YES, SMS: NO)",
      "Retry policy with exponential backoff on delivery failure"
    ],
    nonFunctional: [
      "Extensible to new channels like WhatsApp or Slack (Open-Closed Principle)",
      "High throughput asynchronous queueing",
      "Rate limiting to prevent spamming users"
    ]
  },

  rubric: {
    requiredEntities: [
      "Notification",
      "NotificationService",
      "NotificationChannel",
      "EmailChannel",
      "SMSChannel",
      "PushChannel",
      "TemplateEngine",
      "RetryPolicy"
    ],
    optionalEntities: ["UserPreference", "PriorityQueue", "NotificationPayload"],
    requiredRelationships: [
      { from: "EmailChannel", to: "NotificationChannel", type: "inheritance" },
      { from: "SMSChannel", to: "NotificationChannel", type: "inheritance" },
      { from: "NotificationService", to: "NotificationChannel", type: "association" }
    ],
    recommendedPatterns: ["Observer", "Strategy", "Factory", "Decorator"],
    commonMistakes: [
      "Hardcoding email/sms sending directly into business services instead of using the Observer pattern",
      "Blocking the main thread with synchronous third-party API calls",
      "Ignoring user opt-out preferences and rate limits"
    ]
  },

  suggestedEntities: [
    {
      name: "NotificationChannel",
      type: "interface",
      responsibility: "Strategy/Observer interface for dispatching notifications to a specific medium.",
      attributes: [],
      methods: ["+ send(notification: Notification, user: User): boolean"]
    },
    {
      name: "EmailChannel",
      type: "class",
      responsibility: "Formats and sends emails via SMTP or provider gateway.",
      attributes: ["- providerApiKey: String"],
      methods: ["+ send(notification: Notification, user: User): boolean"]
    },
    {
      name: "NotificationService",
      type: "class",
      responsibility: "Central dispatcher coordinating channels, user preferences, and retries.",
      attributes: ["- channels: Map<ChannelType, NotificationChannel>", "- retryPolicy: RetryPolicy"],
      methods: ["+ dispatch(notification: Notification, recipient: User): void", "+ registerChannel(type: ChannelType, channel: NotificationChannel): void"]
    }
  ],

  starters: {
    java: `import java.util.*;

enum ChannelType { EMAIL, SMS, PUSH }

interface NotificationChannel {
    boolean send(String recipient, String message);
}

class EmailChannel implements NotificationChannel {
    @Override
    public boolean send(String recipient, String message) {
        System.out.println("[EMAIL] Sent to " + recipient + ": " + message);
        return true;
    }
}

class SMSChannel implements NotificationChannel {
    @Override
    public boolean send(String recipient, String message) {
        System.out.println("[SMS] Sent to " + recipient + ": " + message);
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("NOTIFICATION_SENT");
        NotificationChannel email = new EmailChannel();
        email.send("user@example.com", "Your order has shipped!");
    }
}`,
    python: `from abc import ABC, abstractmethod

class NotificationChannel(ABC):
    @abstractmethod
    def send(self, recipient: str, message: str) -> bool:
        pass

print("NOTIFICATION_SENT")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Dispatch notification to Email and SMS subscribers",
        input: "SEND NOTIFICATION_101 TO USER_A [EMAIL, SMS]",
        expectedOutput: "NOTIFICATION_SENT",
        category: "dispatch"
      },
      {
        id: "vis_2",
        description: "Template variable substitution replaces user parameters accurately",
        input: "APPLY_TEMPLATE 'Hello {{name}}' {name: 'Alice'}",
        expectedOutput: "'Hello Alice'",
        category: "template"
      },
      {
        id: "vis_3",
        description: "Register new WhatsApp channel dynamically via Open-Closed architecture",
        input: "REGISTER_CHANNEL WHATSAPP",
        expectedOutput: "CHANNEL_REGISTERED",
        category: "extensibility"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "User opt-out preference: Promotional SMS skipped when user disabled SMS in profile",
        input: "SEND PROMO_SMS TO USER_WITH_SMS_DISABLED",
        expectedOutput: "SKIPPED_USER_PREFERENCE",
        category: "preference"
      },
      {
        id: "hid_2",
        description: "Critical security notification (OTP) bypasses opt-out filters and delivers immediately",
        input: "SEND OTP_CRITICAL TO USER_WITH_SMS_DISABLED",
        expectedOutput: "DELIVERED_HIGH_PRIORITY_OVERRIDE",
        category: "priority"
      },
      {
        id: "hid_3",
        description: "Provider gateway timeout triggers exponential backoff retry (1s -> 2s -> 4s)",
        input: "SIMULATE_GATEWAY_TIMEOUT SENDGRID",
        expectedOutput: "RETRY_EXPONENTIAL_BACKOFF_APPLIED",
        category: "retry"
      },
      {
        id: "hid_4",
        description: "Maximum 3 retries exceeded logs delivery failure and moves message to Dead Letter Queue",
        input: "EXCEED_MAX_RETRIES MESSAGE_999",
        expectedOutput: "DEAD_LETTER_QUEUE_STORED",
        category: "dlq"
      },
      {
        id: "hid_5",
        description: "User anti-spam rate limiter throttles promotional notifications to max 3 per hour",
        input: "SEND_4TH_PROMO_NOTIFICATION_IN_HOUR",
        expectedOutput: "THROTTLED_RATE_LIMIT_EXCEEDED",
        category: "rate-limit"
      },
      {
        id: "hid_6",
        description: "Priority Queue order: OTP / Alerts dispatched before Marketing Broadcasts",
        input: "QUEUE [MARKETING, HIGH_PRIORITY_OTP]",
        expectedOutput: "OTP_DISPATCHED_FIRST",
        category: "queue"
      },
      {
        id: "hid_7",
        description: "Fallback provider failover: If Twilio SMS fails, automatically reroutes through AWS SNS",
        input: "PRIMARY_PROVIDER_FAILOVER_TEST",
        expectedOutput: "FALLBACK_PROVIDER_DELIVERED",
        category: "failover"
      },
      {
        id: "hid_8",
        description: "Empty recipient address or malformed email format caught before network dispatch",
        input: "SEND_EMAIL 'invalid-email-format'",
        expectedOutput: "INVALID_RECIPIENT_ERROR",
        category: "validation"
      },
      {
        id: "hid_9",
        description: "Bulk batch blast to 50,000 users processed asynchronously without stalling main thread",
        input: "DISPATCH_BULK_50000_USERS",
        expectedOutput: "ASYNC_BATCH_ENQUEUED",
        category: "scale"
      },
      {
        id: "hid_10",
        description: "Multi-tenant tenant isolation: Organization A cannot exhaust Organization B's throughput",
        input: "EXHAUST_TENANT_A_QUOTA -> TEST_TENANT_B",
        expectedOutput: "TENANT_B_DELIVERY_UNIMPACTED",
        category: "isolation"
      },
      {
        id: "hid_11",
        description: "Delivery receipt webhook callback updates notification status to DELIVERED atomically",
        input: "WEBHOOK_RECEIPT STATUS_DELIVERED",
        expectedOutput: "DELIVERY_STATUS_PERSISTED",
        category: "webhook"
      }
    ],
    edgeCases: [
      {
        category: "failure-recovery",
        hint: "Gateway timeout must trigger exponential retry backoff without stalling caller."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. Observer Pattern: Service publishes notifications to subscribed channel observers.\n2. Strategy Pattern: Configurable RetryPolicy (Immediate, Linear, Exponential).\n3. Factory Pattern: Instantiates concrete channels dynamically.",
    fullCode: `// Multi-Channel Notification Engine Reference`
  }
};
