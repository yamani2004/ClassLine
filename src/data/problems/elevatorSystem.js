export const elevatorSystemProblem = {
  id: "elevator-system",
  title: "Design a Multi-Elevator Dispatch System",
  category: "State Machine & Scheduling Algorithms",
  difficulty: "Hard",
  targetRole: "SDE-2 / Senior LLD",
  timeMinutes: 45,
  interviewer: {
    name: "Priya Sharma",
    title: "Principal Engineer",
    company: "MetroTower Tech",
    avatar: "👩‍💼",
    openingMessage:
      "Welcome! Today we are designing a multi-car elevator control system for a high-rise building with 40 floors and 4 elevator cars. Walk me through the state transitions, scheduling dispatcher, and how you will structure the classes."
  },
  brief:
    "Design an Elevator Control System (ECS) managing multiple elevator cars across a 40-floor building. The system must process external floor button presses (Up/Down hall calls) and internal destination button presses. It should optimize dispatching (e.g. SCAN / LOOK / Nearest car algorithm), respect weight limits, handle idle/moving/maintenance states, and guarantee safety.",

  clarificationQA: [
    {
      q: "How many elevators and floors does the building have?",
      a: "The building has 40 floors (0 to 39) and 4 elevators operating concurrently."
    },
    {
      q: "How should an incoming hall call be dispatched to an elevator?",
      a: "Use an extensible Dispatcher Strategy (e.g., assign to an elevator moving towards the caller in the same direction, or the nearest idle elevator)."
    },
    {
      q: "What states can an elevator car be in?",
      a: "IDLE, MOVING_UP, MOVING_DOWN, DOOR_OPEN, MAINTENANCE."
    },
    {
      q: "What safety features or constraints are needed?",
      a: "Weight capacity sensor (overload alarm), door obstruction sensor, and emergency stop."
    }
  ],

  defaultRequirements: {
    functional: [
      "Process external floor hall calls (Floor + Direction UP/DOWN)",
      "Process internal destination requests from inside the car",
      "Elevator dispatch algorithm to minimize wait times (SCAN/LOOK)",
      "Door open/close state machine with safety sensor checks"
    ],
    nonFunctional: [
      "Thread-safe request queueing across multiple cars and floor buttons",
      "Extensible dispatch algorithms (Strategy Pattern)",
      "Graceful degradation when an elevator goes into MAINTENANCE mode"
    ]
  },

  rubric: {
    requiredEntities: [
      "ElevatorCar",
      "ElevatorController",
      "FloorRequest",
      "InternalButtonPanel",
      "ExternalHallPanel",
      "DispatchStrategy"
    ],
    optionalEntities: [
      "Door",
      "WeightSensor",
      "DisplayPanel",
      "ElevatorState"
    ],
    requiredRelationships: [
      { from: "ElevatorController", to: "ElevatorCar", type: "composition" },
      { from: "ElevatorCar", to: "InternalButtonPanel", type: "composition" },
      { from: "ElevatorController", to: "DispatchStrategy", type: "association" }
    ],
    recommendedPatterns: ["State", "Strategy", "Observer", "Command"],
    commonMistakes: [
      "Hardcoding elevator direction logic in a single massive while-loop without state objects",
      "Not distinguishing between external hall calls (Direction needed) vs internal calls (Destination only)",
      "Failing to handle weight capacity or emergency stops",
      "Direct coupling of Hall Panel to specific Elevator Car instead of Controller"
    ]
  },

  suggestedEntities: [
    {
      name: "ElevatorCar",
      type: "class",
      responsibility: "Maintains current floor, direction, state, and up/down request queues.",
      attributes: ["- id: int", "- currentFloor: int", "- direction: Direction", "- state: ElevatorState", "- upRequests: TreeSet<Integer>", "- downRequests: TreeSet<Integer>"],
      methods: ["+ move(): void", "+ addInternalRequest(floor: int): void", "+ openDoor(): void", "+ closeDoor(): void"]
    },
    {
      name: "ElevatorController",
      type: "class",
      responsibility: "Coordinates multi-car fleet and delegates external hall calls to best car.",
      attributes: ["- elevators: List<ElevatorCar>", "- dispatchStrategy: DispatchStrategy"],
      methods: ["+ handleHallCall(floor: int, direction: Direction): void", "+ stepSimulation(): void"]
    },
    {
      name: "FloorRequest",
      type: "class",
      responsibility: "Encapsulates floor number, direction, and timestamp.",
      attributes: ["- floor: int", "- direction: Direction", "- timestamp: long"],
      methods: ["+ getFloor(): int", "+ getDirection(): Direction"]
    },
    {
      name: "DispatchStrategy",
      type: "interface",
      responsibility: "Strategy interface for picking the optimal elevator for a hall call.",
      attributes: [],
      methods: ["+ selectBestElevator(elevators: List<ElevatorCar>, request: FloorRequest): ElevatorCar"]
    }
  ],

  starters: {
    java: `import java.util.*;

enum Direction { UP, DOWN, IDLE }
enum ElevatorState { MOVING, IDLE, DOOR_OPEN, MAINTENANCE }

class FloorRequest {
    private final int floor;
    private final Direction direction;
    public FloorRequest(int floor, Direction direction) {
        this.floor = floor;
        this.direction = direction;
    }
    public int getFloor() { return floor; }
    public Direction getDirection() { return direction; }
}

class ElevatorCar {
    private final int id;
    private int currentFloor = 0;
    private Direction direction = Direction.IDLE;
    private ElevatorState state = ElevatorState.IDLE;
    private final TreeSet<Integer> upStops = new TreeSet<>();
    private final TreeSet<Integer> downStops = new TreeSet<>(Collections.reverseOrder());

    public ElevatorCar(int id) { this.id = id; }

    public synchronized void addDestination(int floor) {
        if (floor > currentFloor) upStops.add(floor);
        else if (floor < currentFloor) downStops.add(floor);
        if (direction == Direction.IDLE) {
            direction = floor >= currentFloor ? Direction.UP : Direction.DOWN;
        }
    }

    public synchronized void step() {
        if (direction == Direction.UP) {
            if (!upStops.isEmpty()) {
                currentFloor++;
                if (upStops.contains(currentFloor)) {
                    upStops.remove(currentFloor);
                    System.out.println("Elevator " + id + " stopped at Floor " + currentFloor);
                }
            } else {
                direction = downStops.isEmpty() ? Direction.IDLE : Direction.DOWN;
            }
        } else if (direction == Direction.DOWN) {
            if (!downStops.isEmpty()) {
                currentFloor--;
                if (downStops.contains(currentFloor)) {
                    downStops.remove(currentFloor);
                    System.out.println("Elevator " + id + " stopped at Floor " + currentFloor);
                }
            } else {
                direction = upStops.isEmpty() ? Direction.IDLE : Direction.UP;
            }
        }
    }

    public int getCurrentFloor() { return currentFloor; }
    public Direction getDirection() { return direction; }
    public int getId() { return id; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("ELEVATOR_DISPATCHED");
        ElevatorCar car1 = new ElevatorCar(1);
        car1.addDestination(5);
        for(int i = 0; i < 6; i++) car1.step();
    }
}`,
    python: `from enum import Enum

class Direction(Enum):
    UP = "UP"
    DOWN = "DOWN"
    IDLE = "IDLE"

class ElevatorCar:
    def __init__(self, car_id: int):
        self.car_id = car_id
        self.current_floor = 0
        self.direction = Direction.IDLE
        self.destinations = set()

    def add_destination(self, floor: int):
        self.destinations.add(floor)
        if self.direction == Direction.IDLE:
            self.direction = Direction.UP if floor >= self.current_floor else Direction.DOWN

print("ELEVATOR_DISPATCHED")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Car receives destination 5 from ground floor and moves UP",
        input: "DESTINATION CAR_1 5",
        expectedOutput: "ELEVATOR_DISPATCHED",
        category: "basic"
      },
      {
        id: "vis_2",
        description: "Hall call from Floor 3 UP dispatched to nearest moving elevator",
        input: "HALL_CALL FLOOR_3 UP",
        expectedOutput: "ASSIGNED_CAR_1",
        category: "dispatch"
      },
      {
        id: "vis_3",
        description: "Door state transition: Door opens at destination, holds for timeout, and closes",
        input: "STOP_AT_FLOOR 5 -> DOOR_CYCLE",
        expectedOutput: "DOOR_OPENED_THEN_CLOSED",
        category: "state"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Elevator sorts internal requests in SCAN / Elevator algorithm order (3, 8, 2, 7 -> 2, 3, 7, 8)",
        input: "REQUESTS 3, 8, 2, 7 (CURRENT 0 UP)",
        expectedOutput: "STOPS: 2, 3, 7, 8",
        category: "algorithm"
      },
      {
        id: "hid_2",
        description: "Overloaded weight sensor triggers alarm and prevents door closing",
        input: "WEIGHT_SENSOR EXCEEDS_LIMIT 850KG",
        expectedOutput: "OVERLOAD_ALARM_DOOR_HOLD",
        category: "safety"
      },
      {
        id: "hid_3",
        description: "Emergency stop button pressed inside car halts elevator immediately",
        input: "EMERGENCY_STOP_PRESSED CAR_2",
        expectedOutput: "EMERGENCY_BRAKE_ENGAGED",
        category: "safety"
      },
      {
        id: "hid_4",
        description: "Elevator transitions to MAINTENANCE mode and sheds all pending hall requests back to pool",
        input: "SET_MAINTENANCE CAR_1",
        expectedOutput: "REQUESTS_REASSIGNED_TO_CAR_2",
        category: "state"
      },
      {
        id: "hid_5",
        description: "Concurrent hall calls from all 40 floors dispatched evenly across 4 cars",
        input: "SIMULTANEOUS_HALL_CALLS 40_FLOORS",
        expectedOutput: "BALANCED_FLEET_DISTRIBUTION",
        category: "scale"
      },
      {
        id: "hid_6",
        description: "Starvation prevention: Down requests served once current upward sweep completes",
        input: "PENDING_DOWN_REQUESTS_DURING_UP_SWEEP",
        expectedOutput: "SWEEP_REVERSAL_SERVED",
        category: "algorithm"
      },
      {
        id: "hid_7",
        description: "Door obstruction sensor detected while closing re-opens door safely",
        input: "OBSTRUCTION_DETECTED_DURING_CLOSE",
        expectedOutput: "DOOR_REOPENED_SAFELY",
        category: "safety"
      },
      {
        id: "hid_8",
        description: "Requesting current floor does not trigger movement; simply cycles door",
        input: "DESTINATION CAR_1 0 (ALREADY AT 0)",
        expectedOutput: "DOOR_OPENED_NO_MOVEMENT",
        category: "boundary"
      },
      {
        id: "hid_9",
        description: "Invalid floor request (e.g. Floor 99 or Floor -5) rejected gracefully",
        input: "DESTINATION CAR_1 99",
        expectedOutput: "INVALID_FLOOR_REJECTED",
        category: "validation"
      },
      {
        id: "hid_10",
        description: "VIP priority override assigns dedicated express car without intermediate stops",
        input: "VIP_CALL FLOOR_30_EXPRESS",
        expectedOutput: "EXPRESS_CAR_RESERVED",
        category: "strategy"
      },
      {
        id: "hid_11",
        description: "Concurrent multi-threaded button presses inside car safely synchronize queue",
        input: "CONCURRENT_PRESSES [10, 15, 20, 25]",
        expectedOutput: "THREAD_SAFE_QUEUE_UPDATED",
        category: "concurrency"
      }
    ],
    edgeCases: [
      {
        category: "concurrency",
        hint: "Simultaneous button presses from inside car and external hall must safely sync destination queues."
      },
      {
        category: "starvation",
        hint: "Ensure requests in opposite direction are not starved when continuous same-direction requests arrive."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. State Pattern: Manages transitions between Moving, DoorOpen, Idle, and Maintenance.\n2. Strategy Pattern: Allows swapping SCAN (Elevator Algorithm), LOOK, or Energy-Efficient dispatching.\n3. Observer Pattern: Floor displays and hall lanterns observe elevator floor position updates.",
    fullCode: `// Multi-Elevator Reference Design`
  }
};
