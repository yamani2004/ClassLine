export const vendingMachineProblem = {
  id: "vending-machine",
  title: "Design a State-Driven Vending Machine",
  category: "State Pattern & Inventory Control",
  difficulty: "Easy-Medium",
  targetRole: "SDE-1 / SDE-2 LLD",
  timeMinutes: 45,
  interviewer: {
    name: "Maya Lin",
    title: "Senior Software Engineer",
    company: "Automata Systems",
    avatar: "👩‍💼",
    openingMessage:
      "Welcome! Today we'll design a state-driven automated Vending Machine. Focus on modeling the state transitions cleanly using the State Design Pattern, handling coin/note change return, and managing inventory."
  },
  brief:
    "Design a Vending Machine that accepts cash/coins and card payments, manages inventory across multiple item racks, dispenses products, calculates and dispenses exact change, and supports an admin maintenance mode to restock items or collect cash.",

  clarificationQA: [
    {
      q: "What states does the Vending Machine transition through?",
      a: "Idle/Ready State -> Has Money State -> Selection State -> Dispensing State -> Change Return State -> Sold Out / Maintenance."
    },
    {
      q: "What payment methods are supported?",
      a: "Coins/Notes of various denominations (1, 5, 10, 20, 50) and card tap."
    },
    {
      q: "What happens if the user inserts money and then cancels?",
      a: "The machine must refund the full inserted balance and return to Idle state."
    },
    {
      q: "What if the machine cannot provide exact change?",
      a: "It should display an 'Exact Change Required' warning or refund the transaction if insufficient change is in the coin bank."
    }
  ],

  defaultRequirements: {
    functional: [
      "Accept currency and track inserted balance",
      "Select product by code, check price and rack inventory",
      "Dispense item and compute remaining change",
      "Cancel transaction and refund inserted money",
      "Admin mode to restock inventory and withdraw collected cash"
    ],
    nonFunctional: [
      "State Design Pattern to eliminate giant nested switch-case statements",
      "Clean separation between inventory management, state transitions, and cash repository"
    ]
  },

  rubric: {
    requiredEntities: [
      "VendingMachine",
      "VendingState",
      "IdleState",
      "HasMoneyState",
      "DispenseState",
      "Item",
      "Inventory",
      "CoinBank"
    ],
    optionalEntities: ["Coin", "Note", "Rack"],
    requiredRelationships: [
      { from: "IdleState", to: "VendingState", type: "inheritance" },
      { from: "HasMoneyState", to: "VendingState", type: "inheritance" },
      { from: "VendingMachine", to: "VendingState", type: "association" },
      { from: "VendingMachine", to: "Inventory", type: "composition" }
    ],
    recommendedPatterns: ["State", "Strategy", "Factory"],
    commonMistakes: [
      "Writing a monolithic class with a variable `int state` and huge if-else blocks instead of the State Pattern",
      "Not handling insufficient change scenarios before dispensing",
      "Failing to deduct inventory after dispensing"
    ]
  },

  suggestedEntities: [
    {
      name: "VendingState",
      type: "interface",
      responsibility: "State interface declaring actions: insertCoin, selectItem, dispense, refund.",
      attributes: [],
      methods: ["+ insertMoney(amount: double): void", "+ selectProduct(code: String): void", "+ dispense(): void", "+ refund(): double"]
    },
    {
      name: "IdleState",
      type: "class",
      responsibility: "Initial state waiting for money or selection.",
      attributes: ["- machine: VendingMachine"],
      methods: ["+ insertMoney(amount: double): void", "+ selectProduct(code: String): void"]
    },
    {
      name: "Inventory",
      type: "class",
      responsibility: "Manages product items and counts per slot.",
      attributes: ["- items: Map<String, Item>", "- stock: Map<String, Integer>"],
      methods: ["+ getItem(code: String): Item", "+ hasItem(code: String): boolean", "+ deduct(code: String): void"]
    }
  ],

  starters: {
    java: `import java.util.*;

interface VendingState {
    void insertMoney(double amount);
    void selectProduct(String code);
    void dispense();
    void refund();
}

public class Main {
    public static void main(String[] args) {
        System.out.println("VENDING_MACHINE_READY");
    }
}`,
    python: `from abc import ABC, abstractmethod

class VendingState(ABC):
    @abstractmethod
    def insert_money(self, amount: float): pass
    @abstractmethod
    def select_product(self, code: str): pass

print("VENDING_MACHINE_READY")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Insert $2.00, select Soda ($1.50), dispense item and return $0.50 change",
        input: "INSERT 2.0 -> SELECT A1(1.50)",
        expectedOutput: "VENDING_MACHINE_READY",
        category: "basic-dispense"
      },
      {
        id: "vis_2",
        description: "User inserts $5.00 and presses Cancel: Machine refunds full $5.00 and resets to IdleState",
        input: "INSERT 5.0 -> CANCEL",
        expectedOutput: "REFUNDED_5.0_RESET_IDLE",
        category: "refund"
      },
      {
        id: "vis_3",
        description: "Selecting product with insufficient funds prompts user to insert remaining balance",
        input: "INSERT 1.0 -> SELECT B2(2.50)",
        expectedOutput: "INSUFFICIENT_FUNDS_INSERT_1.50",
        category: "prompt"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Sold out item selection: Selecting rack with 0 stock prompts SOLD_OUT and does not deduct balance",
        input: "SELECT_OUT_OF_STOCK_ITEM C3",
        expectedOutput: "SOLD_OUT_BALANCE_RETAINED",
        category: "inventory"
      },
      {
        id: "hid_2",
        description: "Insufficient change in coin bank triggers transaction rollback and full refund",
        input: "INSERT 100.0 FOR $1.00 ITEM (INSUFFICIENT_CHANGE_IN_VAULT)",
        expectedOutput: "INSUFFICIENT_CHANGE_REFUND_ALL",
        category: "coin-bank"
      },
      {
        id: "hid_3",
        description: "Inventory count decrements by exactly 1 after successful dispense",
        input: "DISPENSE A1 (INITIAL_STOCK: 5)",
        expectedOutput: "STOCK_UPDATED_TO_4",
        category: "inventory"
      },
      {
        id: "hid_4",
        description: "Admin Mode: Restock items updates inventory quantities and item rack mapping",
        input: "ADMIN_LOGIN -> RESTOCK A1 10_UNITS",
        expectedOutput: "RESTOCK_COMPLETED_STOCK_14",
        category: "admin"
      },
      {
        id: "hid_5",
        description: "Admin Mode: Withdraw cash collects accumulated currency and resets cash register balance",
        input: "ADMIN_LOGIN -> WITHDRAW_CASH",
        expectedOutput: "CASH_WITHDRAWN_VAULT_RESET",
        category: "admin"
      },
      {
        id: "hid_6",
        description: "State illegal transition: Attempting to dispense before inserting money throws IllegalStateException",
        input: "CALL_DISPENSE_IN_IDLE_STATE",
        expectedOutput: "ILLEGAL_STATE_EXCEPTION",
        category: "state-pattern"
      },
      {
        id: "hid_7",
        description: "Card payment tap processes contactless payment and dispenses without cash change calculation",
        input: "TAP_CARD $2.50 -> SELECT B2",
        expectedOutput: "CARD_APPROVED_DISPENSED_NO_CHANGE",
        category: "payment"
      },
      {
        id: "hid_8",
        description: "Coin denomination validation rejects invalid tokens, counterfeit coins, or foreign currencies",
        input: "INSERT_INVALID_TOKEN",
        expectedOutput: "INVALID_COIN_REJECTED",
        category: "validation"
      },
      {
        id: "hid_9",
        description: "Exact change calculation optimizes minimum coin count return (e.g. 75 cents = 3 quarters)",
        input: "CALCULATE_CHANGE 0.75",
        expectedOutput: "COINS_RETURNED_3_QUARTERS",
        category: "greedy-algorithm"
      },
      {
        id: "hid_10",
        description: "Dispensing hardware jam timeout enters MAINTENANCE mode and logs error code",
        input: "SIMULATE_MECHANICAL_JAM",
        expectedOutput: "MAINTENANCE_MODE_JAM_ERROR",
        category: "safety"
      },
      {
        id: "hid_11",
        description: "All racks completely empty automatically transitions machine to GLOBAL_OUT_OF_SERVICE state",
        input: "DEPLETE_ALL_INVENTORY",
        expectedOutput: "OUT_OF_SERVICE_DISPLAYED",
        category: "state"
      }
    ],
    edgeCases: [
      {
        category: "out-of-stock",
        hint: "Selecting an out-of-stock item must prompt the user without consuming their balance."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. State Pattern: Encapsulates state-specific behavior in IdleState, HasMoneyState, DispenseState.\n2. Singleton/Strategy: Coin denomination management and change making algorithm.",
    fullCode: `// Vending Machine Reference Solution`
  }
};
