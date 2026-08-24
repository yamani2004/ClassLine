export const lruCacheProblem = {
  id: "lru-cache",
  title: "Design a High-Performance LRU/LFU Cache with TTL",
  category: "Data Structures & Concurrency",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior LLD",
  timeMinutes: 45,
  interviewer: {
    name: "David Kim",
    title: "Staff Systems Engineer",
    company: "DataEngine Core",
    avatar: "👨‍💻",
    openingMessage:
      "Hello! Today we will design an in-memory Key-Value Cache. We want O(1) get/put operations, an extensible eviction policy (LRU / LFU), Time-to-Live (TTL) expiration, and thread-safe read/write operations."
  },
  brief:
    "Design an in-memory Key-Value Cache library. The system must support O(1) average time complexity for `get(key)` and `put(key, value)`, dynamic capacity eviction policies (LRU by default, extensible to LFU/FIFO), optional Time-To-Live (TTL) per key, and thread-safe concurrent access.",

  clarificationQA: [
    {
      q: "What operations must run in O(1) time complexity?",
      a: "Both `get(key)` and `put(key, value)` should operate in O(1) time. LRU is typically backed by a Hash Map + Doubly Linked List."
    },
    {
      q: "How should eviction work when the cache reaches full capacity?",
      a: "The Least Recently Used key should be evicted. The eviction strategy should be decoupled so we can support LFU or FIFO in the future."
    },
    {
      q: "How does TTL (Time-To-Live) expiration work?",
      a: "Keys can have an optional expiration timestamp. Expired keys should return null on `get()` and be cleaned up lazily or via background eviction."
    },
    {
      q: "Do we need thread-safety?",
      a: "Yes. Multiple threads will read and write concurrently. Using ReadWriteLock (e.g. `ReentrantReadWriteLock`) is preferred for read-heavy workloads."
    }
  ],

  defaultRequirements: {
    functional: [
      "O(1) `get(key)` and `put(key, value, optional ttl)`",
      "LRU eviction when maximum capacity is exceeded",
      "Lazy or periodic cleanup of expired keys (TTL)",
      "Extensible eviction policy interface"
    ],
    nonFunctional: [
      "High concurrent read throughput (ReadWriteLock)",
      "Generic Key-Value support (`Cache<K, V>`)",
      "Minimal memory overhead"
    ]
  },

  rubric: {
    requiredEntities: [
      "Cache",
      "Node",
      "DoublyLinkedList",
      "EvictionPolicy",
      "LRUEvictionPolicy",
      "CacheEntry"
    ],
    optionalEntities: ["LFUEvictionPolicy", "TTLManager", "CacheStats"],
    requiredRelationships: [
      { from: "Cache", to: "EvictionPolicy", type: "association" },
      { from: "DoublyLinkedList", to: "Node", type: "composition" }
    ],
    recommendedPatterns: ["Strategy", "Decorator", "Factory"],
    commonMistakes: [
      "Using standard `LinkedHashMap` without demonstrating custom Doubly Linked List Node pointers in interview",
      "Missing write lock when updating LRU order during a `get()` operation (race condition)",
      "Not handling null keys/values or negative capacities"
    ]
  },

  suggestedEntities: [
    {
      name: "Node<K, V>",
      type: "class",
      responsibility: "Doubly linked list node containing key, value, TTL, and prev/next pointers.",
      attributes: ["+ key: K", "+ value: V", "+ prev: Node<K,V>", "+ next: Node<K,V>", "+ expiryTime: long"],
      methods: ["+ isExpired(): boolean"]
    },
    {
      name: "DoublyLinkedList<K, V>",
      type: "class",
      responsibility: "Maintains head and tail pointers to support O(1) addition, removal, and moving to front.",
      attributes: ["- head: Node<K,V>", "- tail: Node<K,V>", "- size: int"],
      methods: ["+ addFirst(node: Node<K,V>): void", "+ remove(node: Node<K,V>): void", "+ removeLast(): Node<K,V>"]
    },
    {
      name: "LRUEvictionPolicy<K, V>",
      type: "class",
      responsibility: "Implements eviction policy by keeping most recently accessed keys at head.",
      attributes: ["- dll: DoublyLinkedList<K,V>", "- map: Map<K, Node<K,V>>"],
      methods: ["+ keyAccessed(key: K): void", "+ evict(): K"]
    }
  ],

  starters: {
    java: `import java.util.*;
import java.util.concurrent.locks.*;

class Node<K, V> {
    K key;
    V value;
    Node<K, V> prev, next;
    long expiryTimeMs;

    Node(K key, V value, long ttlMs) {
        this.key = key;
        this.value = value;
        this.expiryTimeMs = ttlMs > 0 ? System.currentTimeMillis() + ttlMs : Long.MAX_VALUE;
    }
    boolean isExpired() { return System.currentTimeMillis() > expiryTimeMs; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("CACHE_INITIALIZED");
    }
}`,
    python: `class Node:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None

print("CACHE_INITIALIZED")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Put and Get key-value pair in O(1) time",
        input: "PUT k1 v1 -> GET k1",
        expectedOutput: "CACHE_INITIALIZED",
        category: "basic"
      },
      {
        id: "vis_2",
        description: "Evict Least Recently Used key when capacity (2) is exceeded",
        input: "PUT k1 1, PUT k2 2, GET k1, PUT k3 3 -> GET k2",
        expectedOutput: "NULL_EVICTED",
        category: "eviction"
      },
      {
        id: "vis_3",
        description: "Update existing key overwrites value and brings node to most recently used position",
        input: "PUT k1 100, PUT k1 200 -> GET k1",
        expectedOutput: "VALUE_200",
        category: "update"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Key with 100ms TTL expires and returns null upon subsequent get",
        input: "PUT k1 v1 TTL_100MS -> SLEEP 150MS -> GET k1",
        expectedOutput: "EXPIRED_NULL",
        category: "ttl"
      },
      {
        id: "hid_2",
        description: "Single-item capacity cache (capacity = 1) continuously evicts previous entry",
        input: "CAPACITY_1 -> PUT A, PUT B -> GET A",
        expectedOutput: "NULL_A_EVICTED",
        category: "capacity"
      },
      {
        id: "hid_3",
        description: "Concurrent reads and writes by 100 threads protected via ReadWriteLock without corrupted pointers",
        input: "CONCURRENT_100_READS_WRITES",
        expectedOutput: "DLL_POINTERS_VALID",
        category: "concurrency"
      },
      {
        id: "hid_4",
        description: "LFU (Least Frequently Used) eviction strategy evicts key with lowest access count",
        input: "SET_LFU -> PUT A, PUT B, GET A, GET A, PUT C (CAP 2) -> GET B",
        expectedOutput: "NULL_B_EVICTED_LFU",
        category: "strategy"
      },
      {
        id: "hid_5",
        description: "Cache clear operation removes all entries and resets doubly linked list to null",
        input: "CLEAR_CACHE -> GET k1",
        expectedOutput: "NULL_CLEARED",
        category: "lifecycle"
      },
      {
        id: "hid_6",
        description: "Negative capacity initialization throws IllegalArgumentException",
        input: "INIT_CACHE CAPACITY_-5",
        expectedOutput: "ILLEGAL_CAPACITY_ERROR",
        category: "validation"
      },
      {
        id: "hid_7",
        description: "Null key or null value handling behaves consistently without NullPointerException",
        input: "PUT NULL_KEY VALUE",
        expectedOutput: "NULL_KEY_HANDLED",
        category: "validation"
      },
      {
        id: "hid_8",
        description: "Get on non-existent key returns null and does not distort list order",
        input: "GET NON_EXISTENT_KEY",
        expectedOutput: "NULL_NO_REORDER",
        category: "boundary"
      },
      {
        id: "hid_9",
        description: "Cache hit/miss statistics counter tracks total accesses accurately",
        input: "10_HITS_5_MISSES -> GET_STATS",
        expectedOutput: "HIT_RATIO_66.6_PERCENT",
        category: "stats"
      },
      {
        id: "hid_10",
        description: "Continuous 10,000 O(1) insertions verify memory reclaim and garbage collection",
        input: "INSERT_10000_KEYS_CAP_100",
        expectedOutput: "CONSTANT_MEMORY_BOUND",
        category: "memory"
      },
      {
        id: "hid_11",
        description: "Lazy TTL eviction on Get cleans up expired node from Map and Doubly Linked List",
        input: "EXPIRED_KEY_ACCESS -> VERIFY_DLL_SIZE",
        expectedOutput: "NODE_PURGED_FROM_DLL",
        category: "ttl"
      },
      {
        id: "hid_12",
        description: "Read lock upgrade contention under heavy read load maintains sub-millisecond p99",
        input: "READ_HEAVY_BENCHMARK_95_PERCENT_READS",
        expectedOutput: "HIGH_CONCURRENT_THROUGHPUT",
        category: "performance"
      }
    ],
    edgeCases: [
      {
        category: "concurrency",
        hint: "Get operation modifies list order in LRU; ensure read/write lock synchronization."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. Strategy Pattern: EvictionPolicy interface allows switching between LRU, LFU, and FIFO.\n2. Hash Map + Doubly Linked List: Guarantees O(1) lookups and O(1) pointer updates.",
    fullCode: `// LRU Cache Reference Solution`
  }
};
