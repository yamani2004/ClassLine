export const splitwiseProblem = {
  id: "splitwise",
  title: "Design an Expense Sharing Application (Splitwise)",
  category: "Domain Modeling & Graph Simplification",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior LLD",
  timeMinutes: 45,
  interviewer: {
    name: "Marcus Vance",
    title: "Lead Architect",
    company: "FinTech Global",
    avatar: "👨‍💼",
    openingMessage:
      "Welcome to your LLD interview. We'll be designing Splitwise—an expense tracking and bill splitting platform. Focus on extensible split types (Equal, Exact, Percentage), transaction histories, and debt simplification algorithms."
  },
  brief:
    "Design an expense sharing system like Splitwise. Users can create groups, add expenses with different split strategies (EQUAL, EXACT, PERCENTAGE), view individual and group balances, and settle debts. The system should also support debt simplification to minimize total transaction count.",

  clarificationQA: [
    {
      q: "What types of splits must be supported?",
      a: "EQUAL split (divide evenly), EXACT split (explicit amounts specified for each user), and PERCENTAGE split (percentages summing to 100%)."
    },
    {
      q: "Can an expense be paid by multiple people simultaneously?",
      a: "For initial version, support single-payer per expense, but keep the data model extensible for multi-payer splits."
    },
    {
      q: "How should balance sheets be maintained?",
      a: "Maintain user-to-user balances (User A owes User B $20). Balances must update atomically whenever an expense is added or settled."
    },
    {
      q: "How does debt simplification work?",
      a: "Debt simplification takes a directed graph of balances (A->B $10, B->C $10) and simplifies it to minimize transactions (A->C $10)."
    }
  ],

  defaultRequirements: {
    functional: [
      "Add expense with EQUAL, EXACT, or PERCENTAGE splits",
      "Validate split totals (e.g. percentages must sum to 100%, exact amounts match total)",
      "View balances for a single user or group",
      "Settle up balances between two users",
      "Simplify debts across group members"
    ],
    nonFunctional: [
      "Extensible split strategy architecture using Strategy or Factory patterns",
      "Thread-safe balance ledger updates",
      "Precision handling for currency (avoid float rounding errors)"
    ]
  },

  rubric: {
    requiredEntities: [
      "User",
      "Expense",
      "Split",
      "SplitType",
      "ExpenseController",
      "SplitStrategy"
    ],
    optionalEntities: [
      "Group",
      "BalanceSheet",
      "DebtSimplifier",
      "Payment"
    ],
    requiredRelationships: [
      { from: "Expense", to: "Split", type: "composition" },
      { from: "Expense", to: "User", type: "association" },
      { from: "Split", to: "User", type: "association" }
    ],
    recommendedPatterns: ["Strategy", "Factory", "Observer"],
    commonMistakes: [
      "Hardcoding split validation inside a giant switch-case instead of Polymorphic Split classes",
      "Floating point rounding issues in percentage splits (cents missing)",
      "Failing to validate that total split amounts equal the expense amount before committing to ledger"
    ]
  },

  suggestedEntities: [
    {
      name: "User",
      type: "class",
      responsibility: "Represents an individual user in the system.",
      attributes: ["- userId: String", "- name: String", "- email: String"],
      methods: ["+ getUserId(): String", "+ getName(): String"]
    },
    {
      name: "Split",
      type: "class",
      responsibility: "Base class representing a user's share in an expense.",
      attributes: ["- user: User", "- amount: double"],
      methods: ["+ getUser(): User", "+ getAmount(): double", "+ setAmount(amount: double): void"]
    },
    {
      name: "Expense",
      type: "class",
      responsibility: "Represents a monetary transaction paid by one user and shared by others.",
      attributes: ["- id: String", "- amount: double", "- paidBy: User", "- splits: List<Split>", "- splitType: SplitType"],
      methods: ["+ validate(): boolean", "+ getSplits(): List<Split>"]
    },
    {
      name: "SplitStrategy",
      type: "interface",
      responsibility: "Strategy for validating and calculating amounts for different split types.",
      attributes: [],
      methods: ["+ validateAndCompute(totalAmount: double, splits: List<Split>): boolean"]
    }
  ],

  starters: {
    java: `import java.util.*;

enum SplitType { EQUAL, EXACT, PERCENT }

class User {
    private final String id;
    private final String name;
    public User(String id, String name) { this.id = id; this.name = name; }
    public String getId() { return id; }
    public String getName() { return name; }
}

abstract class Split {
    protected User user;
    protected double amount;
    public Split(User user) { this.user = user; }
    public User getUser() { return user; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
}

class EqualSplit extends Split {
    public EqualSplit(User user) { super(user); }
}

class ExactSplit extends Split {
    public ExactSplit(User user, double amount) { super(user); this.amount = amount; }
}

class PercentSplit extends Split {
    private double percent;
    public PercentSplit(User user, double percent) { super(user); this.percent = percent; }
    public double getPercent() { return percent; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("EXPENSE_ADDED");
        User u1 = new User("u1", "Alice");
        User u2 = new User("u2", "Bob");
        System.out.println("Splitwise initialized for " + u1.getName() + " and " + u2.getName());
    }
}`,
    python: `class User:
    def __init__(self, user_id: str, name: str):
        self.user_id = user_id
        self.name = name

class Split:
    def __init__(self, user: User, amount: float = 0.0):
        self.user = user
        self.amount = amount

print("EXPENSE_ADDED")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Add an EQUAL split expense of $300 between 3 users",
        input: "ADD_EXPENSE EQUAL 300 U1 [U1, U2, U3]",
        expectedOutput: "EXPENSE_ADDED",
        category: "basic"
      },
      {
        id: "vis_2",
        description: "Show balances after Bob pays Alice",
        input: "SHOW_BALANCES U1",
        expectedOutput: "U2 owes U1: $100.0, U3 owes U1: $100.0",
        category: "balance"
      },
      {
        id: "vis_3",
        description: "Settle up debt between User 2 and User 1",
        input: "SETTLE_UP U2 U1 100.0",
        expectedOutput: "SETTLED_SUCCESS",
        category: "settlement"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Exact split validation failure: Sum of splits (40 + 50 = 90) does not equal total amount (100)",
        input: "ADD_EXPENSE EXACT 100 U1 [U1: 40, U2: 50]",
        expectedOutput: "INVALID_SPLIT_SUM_ERROR",
        category: "validation"
      },
      {
        id: "hid_2",
        description: "Percentage split validation failure: Sum of percentages (40% + 50% = 90%) does not equal 100%",
        input: "ADD_EXPENSE PERCENT 100 U1 [U1: 40, U2: 50]",
        expectedOutput: "INVALID_PERCENTAGE_SUM_ERROR",
        category: "validation"
      },
      {
        id: "hid_3",
        description: "Percentage split precision rounding: $100 divided 33.33%, 33.33%, 33.34% allocates the exact cent remainder",
        input: "ADD_EXPENSE PERCENT 100 U1 [U1: 33.33, U2: 33.33, U3: 33.34]",
        expectedOutput: "PRECISE_CENTS_ALLOCATED",
        category: "precision"
      },
      {
        id: "hid_4",
        description: "Simplify circular debts: A owes B $10, B owes C $10, C owes A $10 -> Net zero debts",
        input: "SIMPLIFY_CIRCULAR_DEBTS [A->B:10, B->C:10, C->A:10]",
        expectedOutput: "NET_ZERO_ALL_BALANCED",
        category: "graph-algorithm"
      },
      {
        id: "hid_5",
        description: "Simplify multi-node chain: A owes B $50, B owes C $50 -> Simplified to A owes C $50",
        input: "SIMPLIFY_CHAIN_DEBTS [A->B:50, B->C:50]",
        expectedOutput: "SIMPLIFIED_A_OWES_C_50",
        category: "graph-algorithm"
      },
      {
        id: "hid_6",
        description: "Negative expense amount or negative user share rejected",
        input: "ADD_EXPENSE EQUAL -500 U1 [U1, U2]",
        expectedOutput: "NEGATIVE_AMOUNT_REJECTED",
        category: "validation"
      },
      {
        id: "hid_7",
        description: "Concurrent expense additions by multiple users in the same group update balance ledger safely",
        input: "CONCURRENT_ADD_EXPENSES 50_TRANSACTIONS",
        expectedOutput: "THREAD_SAFE_LEDGER_ACCURATE",
        category: "concurrency"
      },
      {
        id: "hid_8",
        description: "Group balance report calculates aggregate group net debt accurately",
        input: "GET_GROUP_BALANCES GROUP_TRIP_2026",
        expectedOutput: "GROUP_NET_ZERO_VERIFIED",
        category: "group"
      },
      {
        id: "hid_9",
        description: "Non-existent user ID in split list throws validation exception",
        input: "ADD_EXPENSE EQUAL 200 U1 [U1, NON_EXISTENT_U999]",
        expectedOutput: "USER_NOT_FOUND_ERROR",
        category: "validation"
      },
      {
        id: "hid_10",
        description: "Partial debt settlement updates remaining balance correctly",
        input: "SETTLE_UP U2 U1 40.0 (OUT OF 100.0)",
        expectedOutput: "REMAINING_BALANCE_60.0",
        category: "settlement"
      },
      {
        id: "hid_11",
        description: "Overpayment settlement attempt (trying to pay $200 when only $100 is owed)",
        input: "SETTLE_UP U2 U1 200.0 (OUT OF 100.0)",
        expectedOutput: "OVERPAYMENT_REVERSAL_U1_OWES_U2_100",
        category: "settlement"
      },
      {
        id: "hid_12",
        description: "Export full transaction audit history for a user sorted chronologically",
        input: "GET_TRANSACTION_HISTORY U1",
        expectedOutput: "AUDIT_LOG_CHRONOLOGICAL",
        category: "history"
      }
    ],
    edgeCases: [
      {
        category: "precision",
        hint: "Percentage split rounding (e.g. 100/3 = 33.33) must allocate the remainder cent correctly."
      },
      {
        category: "negative-value",
        hint: "Reject expenses or splits with negative numbers or percentages."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. Strategy Pattern: SplitStrategy encapsulates validation and share calculations for Equal, Exact, Percent.\n2. Observer Pattern: Notifies users when expenses or settlement requests are posted.\n3. Min-Cash-Flow Graph Algorithm: Simplifies net balances using greedy heap pairing.",
    fullCode: `// Splitwise Reference Solution in Java`
  }
};
