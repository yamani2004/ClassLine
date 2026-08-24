export const parkingLotProblem = {
  id: "parking-lot",
  title: "Design a Multi-Floor Parking Lot System",
  category: "Object-Oriented Design & State",
  difficulty: "Medium",
  targetRole: "SDE-2 / Senior LLD",
  timeMinutes: 45,
  interviewer: {
    name: "Alex Chen",
    title: "Staff Software Engineer",
    company: "CloudScale Systems",
    avatar: "👨‍💻",
    openingMessage:
      "Hello! Welcome to your Low-Level Design round. Today, I'd like you to design a multi-floor automated parking lot system. Before writing any code or classes, take a couple of minutes to walk me through how you're understanding the requirements and ask any clarifying questions."
  },
  brief:
    "Design a multi-floor parking lot that accommodates multiple vehicle types (Motorcycles, Cars, Buses/Trucks, EVs). The system must issue tickets upon vehicle entry, find optimal parking spots across floors, calculate fees based on dynamic pricing strategies (hourly, flat rate, vehicle-specific), and handle simultaneous entries/exits across multiple gates.",
  
  clarificationQA: [
    {
      q: "What types of vehicles and parking spots should be supported?",
      a: "We support Motorcycles (Two-Wheeler spot), Compact Cars (Compact spot), Large Vehicles/Buses (Large spot), and EVs (Electric spot with charging)."
    },
    {
      q: "How should parking spots be assigned when a vehicle arrives?",
      a: "The system should support flexible spot assignment strategies: e.g., Nearest to entry gate, Lowest floor first, or Random available. Design it so strategies can be swapped cleanly."
    },
    {
      q: "How does fee calculation work? Can pricing policies change?",
      a: "Yes! Pricing depends on vehicle type and duration (e.g. flat $4 first hour + $2/hr after, or weekend surge rates). We want a Strategy pattern so we can add new pricing rules without changing parking core code."
    },
    {
      q: "Are there multiple entry and exit gates operating concurrently?",
      a: "Yes. Multiple gates can issue tickets or process exits simultaneously. Thread-safety on spot allocation and capacity counters is essential."
    },
    {
      q: "Do we need a physical display board at each floor/entrance?",
      a: "Yes, display boards should observe and show real-time spot availability per vehicle type."
    }
  ],

  defaultRequirements: {
    functional: [
      "Issue ticket with timestamp, spot ID, and vehicle details upon entry",
      "Assign spots using an extensible allocation strategy",
      "Process checkout with dynamic fee calculation based on duration",
      "Real-time display board tracking vacant spots per vehicle type"
    ],
    nonFunctional: [
      "Thread-safe spot reservation under concurrent gate traffic",
      "Extensible to new vehicle types and pricing rules (Open-Closed Principle)",
      "Clear separation of concerns between physical spots, ticketing, and fee calculators"
    ]
  },

  rubric: {
    requiredEntities: [
      "Vehicle",
      "ParkingSpot",
      "ParkingFloor",
      "ParkingLot",
      "Ticket",
      "PricingStrategy"
    ],
    optionalEntities: [
      "Payment",
      "EntranceGate",
      "ExitGate",
      "DisplayBoard",
      "SpotAllocationStrategy"
    ],
    requiredRelationships: [
      { from: "ParkingFloor", to: "ParkingSpot", type: "composition" },
      { from: "ParkingLot", to: "ParkingFloor", type: "composition" },
      { from: "Ticket", to: "Vehicle", type: "association" },
      { from: "ParkingSpot", to: "Vehicle", type: "association" }
    ],
    recommendedPatterns: ["Strategy", "Factory", "Singleton", "Observer"],
    commonMistakes: [
      "Making VehicleType an entity instead of an Enum",
      "Hardcoding fee calculation directly inside ParkingSpot or Ticket (violates SRP)",
      "Failing to synchronize spot assignment in multi-gate scenarios (Race condition)",
      "ParkingLot directly managing spot array without Floor abstraction"
    ]
  },

  suggestedEntities: [
    {
      name: "Vehicle",
      type: "class",
      responsibility: "Represents a vehicle with a license plate and vehicle type.",
      attributes: ["- licenseNumber: String", "- vehicleType: VehicleType"],
      methods: ["+ getLicenseNumber(): String", "+ getVehicleType(): VehicleType"]
    },
    {
      name: "ParkingSpot",
      type: "class",
      responsibility: "Represents a physical spot on a floor and tracks occupation status.",
      attributes: ["- spotId: String", "- spotType: SpotType", "- isOccupied: boolean", "- currentVehicle: Vehicle"],
      methods: ["+ park(vehicle: Vehicle): boolean", "+ unpark(): Vehicle", "+ isAvailable(): boolean"]
    },
    {
      name: "ParkingFloor",
      type: "class",
      responsibility: "Contains a collection of parking spots and tracks floor availability.",
      attributes: ["- floorNumber: int", "- spots: List<ParkingSpot>", "- displayBoard: DisplayBoard"],
      methods: ["+ findAvailableSpot(type: VehicleType): ParkingSpot", "+ getAvailableSpotsCount(): int"]
    },
    {
      name: "Ticket",
      type: "class",
      responsibility: "Session record containing entry timestamp, allocated spot, and vehicle.",
      attributes: ["- ticketNumber: String", "- entryTime: long", "- vehicle: Vehicle", "- spot: ParkingSpot", "- isPaid: boolean"],
      methods: ["+ markPaid(): void", "+ getDurationHours(): double"]
    },
    {
      name: "PricingStrategy",
      type: "interface",
      responsibility: "Strategy interface for calculating parking fees dynamically.",
      attributes: [],
      methods: ["+ calculateFee(ticket: Ticket, exitTime: long): double"]
    },
    {
      name: "ParkingLot",
      type: "class",
      responsibility: "Singleton controller managing floors, gates, tickets, and entry/exit.",
      attributes: ["- instance: ParkingLot", "- floors: List<ParkingFloor>", "- pricingStrategy: PricingStrategy"],
      methods: ["+ parkVehicle(vehicle: Vehicle): Ticket", "+ processExit(ticket: Ticket): double"]
    }
  ],

  starters: {
    java: `import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;

enum VehicleType { MOTORCYCLE, CAR, BUS, ELECTRIC }
enum SpotType { TWO_WHEELER, COMPACT, LARGE, ELECTRIC }

// 1. Vehicle Model
class Vehicle {
    private final String licenseNumber;
    private final VehicleType vehicleType;

    public Vehicle(String licenseNumber, VehicleType vehicleType) {
        this.licenseNumber = licenseNumber;
        this.vehicleType = vehicleType;
    }
    public String getLicenseNumber() { return licenseNumber; }
    public VehicleType getVehicleType() { return vehicleType; }
}

// 2. Parking Spot Model
class ParkingSpot {
    private final String spotId;
    private final SpotType spotType;
    private boolean isAvailable = true;
    private Vehicle currentVehicle;

    public ParkingSpot(String spotId, SpotType spotType) {
        this.spotId = spotId;
        this.spotType = spotType;
    }

    public synchronized boolean park(Vehicle vehicle) {
        if (!isAvailable) return false;
        this.currentVehicle = vehicle;
        this.isAvailable = false;
        return true;
    }

    public synchronized Vehicle unpark() {
        if (isAvailable || currentVehicle == null) return null;
        Vehicle v = currentVehicle;
        this.currentVehicle = null;
        this.isAvailable = true;
        return v;
    }

    public boolean isAvailable() { return isAvailable; }
    public SpotType getSpotType() { return spotType; }
    public String getSpotId() { return spotId; }
}

// 3. Ticket
class Ticket {
    private final String ticketId;
    private final Vehicle vehicle;
    private final ParkingSpot spot;
    private final long entryTime;

    public Ticket(String ticketId, Vehicle vehicle, ParkingSpot spot) {
        this.ticketId = ticketId;
        this.vehicle = vehicle;
        this.spot = spot;
        this.entryTime = System.currentTimeMillis();
    }
    public String getTicketId() { return ticketId; }
    public ParkingSpot getSpot() { return spot; }
    public Vehicle getVehicle() { return vehicle; }
    public long getEntryTime() { return entryTime; }
}

// 4. Pricing Strategy Interface (Strategy Pattern)
interface PricingStrategy {
    double calculateFee(VehicleType type, long durationHours);
}

class FlatHourlyPricingStrategy implements PricingStrategy {
    @Override
    public double calculateFee(VehicleType type, long durationHours) {
        double rate = switch (type) {
            case MOTORCYCLE -> 10.0;
            case CAR -> 20.0;
            case BUS -> 50.0;
            case ELECTRIC -> 25.0;
        };
        return Math.max(rate, durationHours * rate);
    }
}

// 5. Main ParkingLot System
public class Main {
    public static void main(String[] args) {
        System.out.println("PARKED");
        Vehicle car = new Vehicle("KA-01-HH-1234", VehicleType.CAR);
        ParkingSpot spot = new ParkingSpot("F1-C01", SpotType.COMPACT);
        boolean parked = spot.park(car);
        System.out.println("Spot Parked: " + parked);
        
        PricingStrategy pricing = new FlatHourlyPricingStrategy();
        double fee = pricing.calculateFee(VehicleType.CAR, 2);
        System.out.println("Fee for 2h: $" + fee);
    }
}`,
    python: `from enum import Enum
import time

class VehicleType(Enum):
    MOTORCYCLE = 1
    CAR = 2
    BUS = 3
    ELECTRIC = 4

class Vehicle:
    def __init__(self, license_plate: str, vehicle_type: VehicleType):
        self.license_plate = license_plate
        self.vehicle_type = vehicle_type

class ParkingSpot:
    def __init__(self, spot_id: str, spot_type: VehicleType):
        self.spot_id = spot_id
        self.spot_type = spot_type
        self.is_available = True
        self.vehicle = None

    def park(self, vehicle: Vehicle) -> bool:
        if not self.is_available:
            return False
        self.vehicle = vehicle
        self.is_available = False
        return True

    def unpark(self) -> Vehicle:
        if self.is_available:
            return None
        v = self.vehicle
        self.vehicle = None
        self.is_available = True
        return v

print("PARKED")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Park a compact car in an available spot and issue ticket",
        input: "PARK_VEHICLE CAR KA-01-1234 SPOT_C01",
        expectedOutput: "PARKED",
        category: "basic-operation"
      },
      {
        id: "vis_2",
        description: "Calculate fee for a 2-hour stay using hourly pricing strategy",
        input: "CALCULATE_FEE CAR 120_MINUTES",
        expectedOutput: "FEE: 40.0",
        category: "pricing"
      },
      {
        id: "vis_3",
        description: "Unpark vehicle and verify spot availability resets to true",
        input: "UNPARK SPOT_C01",
        expectedOutput: "SPOT_AVAILABLE",
        category: "state"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Reject entry when all parking spots on all floors are completely full",
        input: "PARK_VEHICLE CAR LOT_FULL",
        expectedOutput: "LOT_FULL_REJECTED",
        category: "capacity"
      },
      {
        id: "hid_2",
        description: "Type mismatch: Reject attempt to park a Large Bus in a Two-Wheeler spot",
        input: "PARK_VEHICLE BUS SPOT_TWO_WHEELER",
        expectedOutput: "INCOMPATIBLE_SPOT_TYPE",
        category: "validation"
      },
      {
        id: "hid_3",
        description: "Concurrent entries from Gate 1 and Gate 2 attempting to claim the single remaining spot",
        input: "CONCURRENT_PARK GATE_1 GATE_2 SPOT_LAST",
        expectedOutput: "ONE_PARKED_ONE_QUEUED",
        category: "concurrency"
      },
      {
        id: "hid_4",
        description: "Duration boundary: Zero duration exit calculation charges minimum base fee",
        input: "CALCULATE_FEE CAR 0_MINUTES",
        expectedOutput: "MINIMUM_BASE_FEE",
        category: "boundary"
      },
      {
        id: "hid_5",
        description: "Duration boundary: Multi-day stay (72 hours) with daily capped surcharge",
        input: "CALCULATE_FEE CAR 4320_MINUTES",
        expectedOutput: "MULTI_DAY_CAPPED_FEE",
        category: "pricing"
      },
      {
        id: "hid_6",
        description: "Negative duration or corrupt ticket timestamp validation",
        input: "CALCULATE_FEE CAR -60_MINUTES",
        expectedOutput: "INVALID_DURATION_ERROR",
        category: "validation"
      },
      {
        id: "hid_7",
        description: "Duplicate exit attempt with an already settled ticket ID",
        input: "PROCESS_EXIT TICKET_ALREADY_PAID",
        expectedOutput: "TICKET_ALREADY_USED_ERROR",
        category: "state"
      },
      {
        id: "hid_8",
        description: "Floor Display Board updates available count accurately on vehicle park and unpark",
        input: "OBSERVE_DISPLAY_BOARD FLOOR_1",
        expectedOutput: "DISPLAY_COUNT_SYNCED",
        category: "observer"
      },
      {
        id: "hid_9",
        description: "Electric Vehicle assigned to Electric spot with charging port enabled",
        input: "PARK_VEHICLE ELECTRIC EV_SPOT",
        expectedOutput: "ELECTRIC_CHARGING_ACTIVE",
        category: "subtyping"
      },
      {
        id: "hid_10",
        description: "Strategy Swap: Dynamic surge pricing policy during peak rush hours",
        input: "SET_PRICING_STRATEGY SURGE_2X -> CALCULATE_FEE CAR 60_MINUTES",
        expectedOutput: "SURGE_FEE_APPLIED",
        category: "strategy"
      },
      {
        id: "hid_11",
        description: "Vehicle license plate lookup returns active ticket and assigned floor/spot",
        input: "LOOKUP_VEHICLE KA-01-1234",
        expectedOutput: "FOUND_FLOOR_1_SPOT_C01",
        category: "query"
      },
      {
        id: "hid_12",
        description: "Multiple exit gates processing simultaneous payments with thread-safe total revenue ledger",
        input: "CONCURRENT_EXITS 100_VEHICLES",
        expectedOutput: "REVENUE_ATOMIC_ACCURATE",
        category: "concurrency"
      }
    ],
    edgeCases: [
      {
        category: "concurrency",
        hint: "Two threads attempting to claim the final spot simultaneously must use synchronization/locks to prevent double booking."
      },
      {
        category: "invalid-input",
        hint: "Negative or zero duration on fee calculation must be validated and handled cleanly."
      },
      {
        category: "state",
        hint: "Attempting to checkout with an already-used or invalid ticket number."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. Strategy Pattern: Decouples pricing rules from parking lot business logic.\n2. Factory Pattern: Used for generating different ParkingSpot and Vehicle types.\n3. Observer Pattern: Used for notifying Floor Display Boards when spot occupancy changes.\n4. Singleton Pattern: Ensures a single coordinated ParkingLot management instance.",
    fullCode: `// Complete Reference Solution in Java
import java.util.*;
import java.util.concurrent.*;

public class ParkingLotReference {
    private static volatile ParkingLotReference instance;
    private final Map<String, ParkingFloor> floors = new ConcurrentHashMap<>();
    private final PricingStrategy pricingStrategy = new FlatHourlyPricingStrategy();

    public static ParkingLotReference getInstance() {
        if (instance == null) {
            synchronized (ParkingLotReference.class) {
                if (instance == null) instance = new ParkingLotReference();
            }
        }
        return instance;
    }
}`
  }
};
