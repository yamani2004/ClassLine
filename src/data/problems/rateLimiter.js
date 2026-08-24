export const rateLimiterProblem = {
  id: "rate-limiter",
  title: "Design an Extensible API Rate Limiter",
  category: "Concurrency & Algorithms",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior Backend",
  timeMinutes: 45,
  interviewer: {
    name: "Elena Rostova",
    title: "Staff Infrastructure Engineer",
    company: "ScaleFlow",
    avatar: "👩‍💻",
    openingMessage:
      "Hi! Today we want you to design a multi-tenant API Rate Limiter. We need to support multiple rate limiting algorithms like Token Bucket and Sliding Window, enforce limits per user or API key, and ensure thread safety under high throughput."
  },
  brief:
    "Design an in-memory API Rate Limiter that inspects incoming requests and determines whether to allow or reject them (HTTP 429 Too Many Requests). The system must support configurable strategies (Token Bucket, Leaky Bucket, Sliding Window Log), per-client rate rules, and high concurrent throughput with thread safety.",

  clarificationQA: [
    {
      q: "What rate limiting algorithms should be supported?",
      a: "The core design must support Token Bucket and Sliding Window algorithms cleanly via a Strategy interface."
    },
    {
      q: "How are clients identified for rate limiting?",
      a: "Clients can be identified by API Key, User ID, or IP Address. Different clients can have different quota tiers (e.g. Free: 10 req/min, Premium: 1000 req/min)."
    },
    {
      q: "Is this single-node in-memory or distributed across Redis?",
      a: "Focus on in-memory Low-Level Design first, with thread-safe locks/atomic primitives. Keep interfaces clean so Redis-backed storage can be swapped in."
    }
  ],

  defaultRequirements: {
    functional: [
      "Allow or reject incoming requests based on configured rate limit",
      "Support multiple rate limiting algorithms via Strategy pattern",
      "Configurable thresholds per client tier",
      "Reset or replenish tokens/windows accurately with time"
    ],
    nonFunctional: [
      "Ultra-low latency (< 1ms per check)",
      "Thread-safe synchronization to prevent race conditions during high concurrency",
      "Memory efficient storage of client request windows"
    ]
  },

  rubric: {
    requiredEntities: [
      "RateLimiter",
      "RateLimiterStrategy",
      "TokenBucketRateLimiter",
      "SlidingWindowRateLimiter",
      "ClientRule",
      "RateLimiterManager"
    ],
    optionalEntities: ["TokenBucket", "SlidingLog", "UserTier"],
    requiredRelationships: [
      { from: "TokenBucketRateLimiter", to: "RateLimiterStrategy", type: "inheritance" },
      { from: "RateLimiterManager", to: "RateLimiterStrategy", type: "association" }
    ],
    recommendedPatterns: ["Strategy", "Factory", "Singleton"],
    commonMistakes: [
      "Lack of thread safety causing race conditions on token counts",
      "Sliding Window Log holding timestamps in memory indefinitely without cleanup (memory leak)",
      "Coupling the rate limiting logic directly into the HTTP handler instead of a decoupled strategy"
    ]
  },

  suggestedEntities: [
    {
      name: "RateLimiterStrategy",
      type: "interface",
      responsibility: "Common contract for checking whether a client request is allowed.",
      attributes: [],
      methods: ["+ allowRequest(clientId: String): boolean"]
    },
    {
      name: "TokenBucketRateLimiter",
      type: "class",
      responsibility: "Implements Token Bucket algorithm with capacity, refill rate, and timestamp.",
      attributes: ["- capacity: long", "- refillTokensPerSec: double", "- availableTokens: double", "- lastRefillTime: long"],
      methods: ["+ allowRequest(clientId: String): boolean", "- refill(): void"]
    },
    {
      name: "SlidingWindowRateLimiter",
      type: "class",
      responsibility: "Implements Sliding Window Log using deque/queue of timestamps.",
      attributes: ["- windowSizeMs: long", "- maxRequests: int", "- requestLogs: ConcurrentMap<String, Deque<Long>>"],
      methods: ["+ allowRequest(clientId: String): boolean", "- evictOldEntries(now: long): void"]
    }
  ],

  starters: {
    java: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

interface RateLimiterStrategy {
    boolean allowRequest(String clientId);
}

class TokenBucketRateLimiter implements RateLimiterStrategy {
    private final long capacity;
    private final double refillRatePerSec;
    private double currentTokens;
    private long lastRefillTimestamp;

    public TokenBucketRateLimiter(long capacity, double refillRatePerSec) {
        this.capacity = capacity;
        this.refillRatePerSec = refillRatePerSec;
        this.currentTokens = capacity;
        this.lastRefillTimestamp = System.currentTimeMillis();
    }

    @Override
    public synchronized boolean allowRequest(String clientId) {
        refill();
        if (currentTokens >= 1.0) {
            currentTokens -= 1.0;
            return true;
        }
        return false;
    }

    private void refill() {
        long now = System.currentTimeMillis();
        double elapsedSec = (now - lastRefillTimestamp) / 1000.0;
        currentTokens = Math.min(capacity, currentTokens + elapsedSec * refillRatePerSec);
        lastRefillTimestamp = now;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("RATE_LIMITER_READY");
        RateLimiterStrategy limiter = new TokenBucketRateLimiter(5, 1);
        System.out.println("Request 1 allowed: " + limiter.allowRequest("user123"));
    }
}`,
    python: `import time

class TokenBucketRateLimiter:
    def __init__(self, capacity: int, refill_rate_per_sec: float):
        self.capacity = capacity
        self.refill_rate = refill_rate_per_sec
        self.tokens = capacity
        self.last_refill = time.time()

    def allow_request(self, client_id: str) -> bool:
        now = time.time()
        elapsed = now - self.last_refill
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_refill = now

        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

print("RATE_LIMITER_READY")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Allow burst requests up to configured bucket capacity (5 requests)",
        input: "REQUESTS 5 (CAPACITY 5)",
        expectedOutput: "RATE_LIMITER_READY",
        category: "burst"
      },
      {
        id: "vis_2",
        description: "Reject 6th request when bucket tokens are completely exhausted (HTTP 429)",
        input: "REQUEST 6 (NO TOKENS)",
        expectedOutput: "REJECTED_429",
        category: "rate-limit"
      },
      {
        id: "vis_3",
        description: "Token replenishment: Verify tokens refill after elapsed time passes",
        input: "WAIT 2_SECONDS -> REQUEST",
        expectedOutput: "ALLOWED_AFTER_REFILL",
        category: "refill"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Concurrent burst of 100 threads hitting bucket capacity 10 permits exactly 10 requests",
        input: "CONCURRENT 100 THREADS (CAPACITY 10)",
        expectedOutput: "EXACTLY_10_ALLOWED_90_REJECTED",
        category: "concurrency"
      },
      {
        id: "hid_2",
        description: "Sliding Window Log: Evicts timestamps older than 60s window without memory leak",
        input: "SLIDING_WINDOW_EVICTION_TEST",
        expectedOutput: "OLD_TIMESTAMPS_EVICTED",
        category: "memory"
      },
      {
        id: "hid_3",
        description: "Per-Client Quota Isolation: Exhausting quota for Client A does not block Client B",
        input: "EXHAUST_CLIENT_A -> TEST_CLIENT_B",
        expectedOutput: "CLIENT_B_ALLOWED",
        category: "isolation"
      },
      {
        id: "hid_4",
        description: "Tiered rate rules: Premium client (100 req/min) vs Free tier (5 req/min)",
        input: "APPLY_TIERS [PREMIUM, FREE]",
        expectedOutput: "TIER_LIMITS_ENFORCED",
        category: "tier"
      },
      {
        id: "hid_5",
        description: "Leaky Bucket strategy smoothly spaces requests with constant outflow rate",
        input: "LEAKY_BUCKET_STEADY_DRAIN",
        expectedOutput: "CONSTANT_EMISSION_RATE",
        category: "algorithm"
      },
      {
        id: "hid_6",
        description: "Sliding Window Counter approximation handles window edge spike without double burst",
        input: "WINDOW_BOUNDARY_BURST_ATTACK",
        expectedOutput: "SPIKE_THROTTLED",
        category: "algorithm"
      },
      {
        id: "hid_7",
        description: "Empty or null client ID throws validation error",
        input: "ALLOW_REQUEST NULL_CLIENT",
        expectedOutput: "INVALID_CLIENT_ID_ERROR",
        category: "validation"
      },
      {
        id: "hid_8",
        description: "Zero capacity bucket rejects all requests immediately",
        input: "CREATE_BUCKET CAPACITY_0",
        expectedOutput: "ALL_REQUESTS_REJECTED",
        category: "boundary"
      },
      {
        id: "hid_9",
        description: "High concurrency token consumption lock contention benchmark (< 2ms p99 latency)",
        input: "BENCHMARK_10000_CONCURRENT_CHECKS",
        expectedOutput: "LATENCY_SUB_2MS",
        category: "performance"
      },
      {
        id: "hid_10",
        description: "Dynamic rate update: Admin increases client quota at runtime without restart",
        input: "UPDATE_QUOTA CLIENT_1 100_RPS",
        expectedOutput: "DYNAMIC_QUOTA_APPLIED",
        category: "configuration"
      },
      {
        id: "hid_11",
        description: "Clock backward jump (NTP sync / clock skew) does not lock tokens forever",
        input: "SIMULATE_CLOCK_BACKWARD_10_SECONDS",
        expectedOutput: "CLOCK_SKEW_PROTECTED",
        category: "robustness"
      }
    ],
    edgeCases: [
      {
        category: "concurrency",
        hint: "Two requests arriving simultaneously at 0.00ms must synchronize token consumption to prevent over-allocation."
      },
      {
        category: "clock-skew",
        hint: "System clock changes or backward jumps must not cause infinite token lock."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. Strategy Pattern: RateLimiterStrategy allows plugging in TokenBucket, LeakyBucket, SlidingWindowLog.\n2. Factory Pattern: RateLimiterFactory creates configured limiter instances based on client tier.",
    fullCode: `// Rate Limiter Reference Solution`
  }
};
