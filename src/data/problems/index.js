import { parkingLotProblem } from "./parkingLot.js";
import { elevatorSystemProblem } from "./elevatorSystem.js";
import { splitwiseProblem } from "./splitwise.js";
import { rateLimiterProblem } from "./rateLimiter.js";
import { lruCacheProblem } from "./lruCache.js";
import { movieBookingProblem } from "./movieBooking.js";
import { notificationEngineProblem } from "./notificationEngine.js";
import { vendingMachineProblem } from "./vendingMachine.js";

export const BUILTIN_PROBLEMS = [
  parkingLotProblem,
  elevatorSystemProblem,
  splitwiseProblem,
  rateLimiterProblem,
  lruCacheProblem,
  movieBookingProblem,
  notificationEngineProblem,
  vendingMachineProblem,
];

export const PROBLEMS = BUILTIN_PROBLEMS;

export function loadCustomProblems() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("classline_custom_problems") || "[]");
  } catch {
    return [];
  }
}

export function saveCustomProblem(problem) {
  if (typeof window === "undefined") return;
  try {
    const existing = loadCustomProblems();
    const index = existing.findIndex((p) => p.id === problem.id);
    let updated;
    if (index >= 0) {
      updated = [...existing];
      updated[index] = problem;
    } else {
      updated = [problem, ...existing];
    }
    localStorage.setItem("classline_custom_problems", JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Failed to save custom problem", err);
  }
}

export function deleteCustomProblem(problemId) {
  if (typeof window === "undefined") return;
  try {
    const existing = loadCustomProblems();
    const updated = existing.filter((p) => p.id !== problemId);
    localStorage.setItem("classline_custom_problems", JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Failed to delete custom problem", err);
  }
}

export function getAllProblems(customProblems = []) {
  return [...(customProblems || []), ...BUILTIN_PROBLEMS];
}

export function getProblemById(id, customProblems = []) {
  const all = getAllProblems(customProblems);
  return all.find((p) => p.id === id) || all[0];
}

export function getRandomProblem(excludeId = null, customProblems = []) {
  const all = getAllProblems(customProblems);
  const pool = excludeId ? all.filter((p) => p.id !== excludeId) : all;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || all[0];
}
