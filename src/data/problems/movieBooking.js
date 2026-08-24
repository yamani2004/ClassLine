export const movieBookingProblem = {
  id: "movie-booking",
  title: "Design a Movie Ticket Booking Platform (BookMyShow)",
  category: "Concurrency & Distributed Locks",
  difficulty: "Hard",
  targetRole: "SDE-2 / Staff Engineer",
  timeMinutes: 45,
  interviewer: {
    name: "Rachel Green",
    title: "Senior Staff Engineer",
    company: "CinemaStream",
    avatar: "👩‍💻",
    openingMessage:
      "Welcome! Today we will design an online Movie Ticket Booking System like BookMyShow. The most critical aspect is seat selection concurrency, temporary seat locking with timeouts (e.g. 5-minute checkout lock), cinema hall layouts, and booking status transitions."
  },
  brief:
    "Design an online movie ticket booking platform. Users can browse movies across cities, cinemas, and showtimes, view seat layouts with pricing tiers (Silver, Gold, VIP), temporarily lock seats during payment checkout with an auto-expiry timer, and finalize bookings upon payment completion.",

  clarificationQA: [
    {
      q: "How does temporary seat locking work?",
      a: "When a user selects seats, they are placed in a 'TEMPORARILY_LOCKED' state for 5 minutes. If payment succeeds, they become 'BOOKED'. If payment fails or timeout expires, they revert to 'AVAILABLE'."
    },
    {
      q: "Can two users select the same seat at the exact same moment?",
      a: "No! Only one user can acquire the lock on a seat. Concurrency control and optimistic/pessimistic locking must prevent double-booking."
    },
    {
      q: "What is the relationship between Cinema, Hall, Show, and Seat?",
      a: "A Cinema has multiple CinemaHalls (screens). A CinemaHall has physical Seats. A Show is an instance of a Movie played in a CinemaHall at a specific time, with its own ShowSeat booking states."
    }
  ],

  defaultRequirements: {
    functional: [
      "Search and browse movies by city, cinema, and showtime",
      "View real-time seat availability map with tiered pricing",
      "Temporary seat reservation with 5-minute lock & auto-release",
      "Payment processing and confirmed ticket generation"
    ],
    nonFunctional: [
      "Strict concurrency safety preventing double booking of seats",
      "High read throughput for browsing showtimes and seat maps",
      "Graceful lock release on user disconnect or payment cancellation"
    ]
  },

  rubric: {
    requiredEntities: [
      "Movie",
      "Cinema",
      "CinemaHall",
      "Show",
      "Seat",
      "ShowSeat",
      "Booking",
      "Payment"
    ],
    optionalEntities: ["City", "SeatLockManager", "PricingStrategy"],
    requiredRelationships: [
      { from: "Cinema", to: "CinemaHall", type: "composition" },
      { from: "Show", to: "ShowSeat", type: "composition" },
      { from: "Booking", to: "ShowSeat", type: "association" }
    ],
    recommendedPatterns: ["Strategy", "State", "Factory", "Observer"],
    commonMistakes: [
      "Modifying the physical Seat entity's state instead of creating a ShowSeat instance per show",
      "No mechanism to auto-expire temporary seat locks",
      "Race condition allowing two concurrent checkouts for the exact same seat"
    ]
  },

  suggestedEntities: [
    {
      name: "Show",
      type: "class",
      responsibility: "An instance of a Movie playing in a CinemaHall at a specific time.",
      attributes: ["- showId: String", "- movie: Movie", "- hall: CinemaHall", "- startTime: Date", "- showSeats: Map<String, ShowSeat>"],
      methods: ["+ getAvailableSeats(): List<ShowSeat>", "+ lockSeats(seatIds: List<String>, user: User): boolean"]
    },
    {
      name: "ShowSeat",
      type: "class",
      responsibility: "Tracks the booking status and lock timestamp of a specific seat for a given show.",
      attributes: ["- seat: Seat", "- status: SeatStatus", "- lockedAt: long", "- price: double"],
      methods: ["+ lock(): boolean", "+ unlock(): void", "+ book(): void", "+ isLockExpired(): boolean"]
    },
    {
      name: "Booking",
      type: "class",
      responsibility: "Represents a completed reservation with payment and ticket details.",
      attributes: ["- bookingId: String", "- user: User", "- show: Show", "- bookedSeats: List<ShowSeat>", "- status: BookingStatus"],
      methods: ["+ confirmPayment(payment: Payment): void", "+ cancel(): void"]
    }
  ],

  starters: {
    java: `import java.util.*;

enum SeatStatus { AVAILABLE, TEMPORARILY_LOCKED, BOOKED }

class ShowSeat {
    private final String seatId;
    private SeatStatus status = SeatStatus.AVAILABLE;
    private long lockedTimestamp = 0;

    public ShowSeat(String seatId) { this.seatId = seatId; }

    public synchronized boolean lockSeat() {
        if (status == SeatStatus.AVAILABLE || (status == SeatStatus.TEMPORARILY_LOCKED && isExpired())) {
            status = SeatStatus.TEMPORARILY_LOCKED;
            lockedTimestamp = System.currentTimeMillis();
            return true;
        }
        return false;
    }

    public synchronized void confirmBooking() {
        if (status == SeatStatus.TEMPORARILY_LOCKED) {
            status = SeatStatus.BOOKED;
        }
    }

    private boolean isExpired() {
        return System.currentTimeMillis() - lockedTimestamp > 5 * 60 * 1000;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println("SEAT_LOCKED");
        ShowSeat seat = new ShowSeat("A1");
        boolean locked = seat.lockSeat();
        System.out.println("Seat locked: " + locked);
    }
}`,
    python: `from enum import Enum

class SeatStatus(Enum):
    AVAILABLE = 1
    LOCKED = 2
    BOOKED = 3

print("SEAT_LOCKED")`
  },

  tests: {
    visibleTestCases: [
      {
        id: "vis_1",
        description: "Lock available seats A1, A2 for 5 minutes during checkout",
        input: "LOCK_SEATS SHOW_101 [A1, A2]",
        expectedOutput: "SEAT_LOCKED",
        category: "locking"
      },
      {
        id: "vis_2",
        description: "Confirm payment and transition seat status to BOOKED",
        input: "CONFIRM_PAYMENT BOOKING_99",
        expectedOutput: "BOOKING_CONFIRMED",
        category: "booking"
      },
      {
        id: "vis_3",
        description: "Cancel in-progress checkout releases lock immediately back to AVAILABLE",
        input: "CANCEL_CHECKOUT BOOKING_99",
        expectedOutput: "SEATS_RELEASED_AVAILABLE",
        category: "release"
      }
    ],
    hiddenTestCases: [
      {
        id: "hid_1",
        description: "Two simultaneous users attempting to acquire lock on the exact same seat A1",
        input: "CONCURRENT_LOCK U1, U2 ON A1",
        expectedOutput: "U1_LOCKED_U2_REJECTED",
        category: "concurrency"
      },
      {
        id: "hid_2",
        description: "Seat lock expires automatically after 5-minute timeout window without payment",
        input: "LOCK_SEAT A1 -> SLEEP 301_SECONDS -> ATTEMPT_BOOK",
        expectedOutput: "LOCK_EXPIRED_AVAILABLE_FOR_OTHERS",
        category: "timeout"
      },
      {
        id: "hid_3",
        description: "Multi-seat atomic lock: If 3 of 4 requested seats are available, entire transaction rolls back",
        input: "LOCK_BATCH [A1, A2, A3, A4(OCCUPIED)]",
        expectedOutput: "ALL_OR_NONE_ROLLBACK",
        category: "atomicity"
      },
      {
        id: "hid_4",
        description: "Tiered seat pricing: VIP seats charge 1.5x of base silver price",
        input: "CALCULATE_PRICE SEAT_VIP",
        expectedOutput: "TIER_PRICING_CALCULATED",
        category: "pricing"
      },
      {
        id: "hid_5",
        description: "Payment gateway failure releases locked seats back to public pool immediately",
        input: "PAYMENT_FAILED_INSUFFICIENT_FUNDS",
        expectedOutput: "SEATS_REVERTED_AVAILABLE",
        category: "failure"
      },
      {
        id: "hid_6",
        description: "Lock acquisition on already permanently booked seat returns explicit ALREADY_BOOKED error",
        input: "LOCK_SEAT BOOKED_A1",
        expectedOutput: "SEAT_ALREADY_BOOKED_ERROR",
        category: "state"
      },
      {
        id: "hid_7",
        description: "Cinema Hall capacity limit: Entire show sold out transitions show status to HOUSEFULL",
        input: "BOOK_ALL_REMAINING_SEATS SHOW_101",
        expectedOutput: "SHOW_STATUS_HOUSEFULL",
        category: "state"
      },
      {
        id: "hid_8",
        description: "Search shows by City (e.g. San Francisco) and Movie Title returns matching screenings",
        input: "SEARCH_SHOWS CITY_SF MOVIE_INCEPTION",
        expectedOutput: "SCREENINGS_FILTERED",
        category: "query"
      },
      {
        id: "hid_9",
        description: "Duplicate booking confirmation attempt with same payment token prevented (Idempotency)",
        input: "CONFIRM_PAYMENT PAYMENT_TOKEN_123 TWICE",
        expectedOutput: "IDEMPOTENT_SINGLE_BOOKING",
        category: "idempotency"
      },
      {
        id: "hid_10",
        description: "Peak weekend surge strategy dynamically adjusts seat price for Friday evening shows",
        input: "CALCULATE_SURGE_PRICE FRIDAY_8PM",
        expectedOutput: "PEAK_SURGE_APPLIED",
        category: "pricing"
      },
      {
        id: "hid_11",
        description: "1000 concurrent users browsing showtimes and seating layouts simultaneously with 0 lock contention",
        input: "READ_BENCHMARK_1000_BROWSERS",
        expectedOutput: "HIGH_READ_CONCURRENCY",
        category: "performance"
      },
      {
        id: "hid_12",
        description: "Booking cancellation before showtime applies cancellation refund policy",
        input: "CANCEL_BOOKING 2_HOURS_BEFORE_SHOW",
        expectedOutput: "REFUND_PROCESSED_SEATS_RESTOCKED",
        category: "refund"
      }
    ],
    edgeCases: [
      {
        category: "concurrency",
        hint: "Pessimistic or Distributed Lock required to prevent concurrent lock overrides."
      }
    ]
  },

  referenceSolution: {
    patternsExplanation:
      "1. State Pattern: Manages transitions between Available -> Temporarily Locked -> Booked -> Expired.\n2. Strategy Pattern: Dynamic seat pricing based on weekend surges or seat tiers.",
    fullCode: `// BookMyShow Reference Design`
  }
};
