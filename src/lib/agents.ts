export type AgentId = "planner" | "coder" | "reviewer" | "tester" | "debugger";
export type AgentStatus = "idle" | "running" | "done" | "failed";

export const AGENTS: { id: AgentId; name: string; role: string; color: string }[] = [
  {
    id: "planner",
    name: "Planner Agent",
    role: "Understands your requirements and breaks the task into smaller steps.",
    color: "var(--agent-planner)",
  },
  {
    id: "coder",
    name: "Coding Agent",
    role: "Generates the required code based on the plan.",
    color: "var(--agent-coder)",
  },
  {
    id: "reviewer",
    name: "Code Review Agent",
    role: "Checks code quality, syntax, logic and potential issues.",
    color: "var(--agent-reviewer)",
  },
  {
    id: "tester",
    name: "Testing Agent",
    role: "Executes tests and checks whether the code produces the expected output.",
    color: "var(--agent-tester)",
  },
  {
    id: "debugger",
    name: "Debugging Agent",
    role: "Identifies errors, fixes bugs and sends corrected code for testing again.",
    color: "var(--agent-debugger)",
  },
];

/** Order the agents work in. Testing runs twice: once before and once after the fix. */
export const STEPS: AgentId[] = ["planner", "coder", "reviewer", "tester", "debugger", "tester"];

type Language = {
  id: string;
  name: string;
  file: string;
  comment: string;
  code: (guard: boolean) => string;
};

export const LANGUAGES: Language[] = [
  {
    id: "python",
    name: "Python",
    file: "solution.py",
    comment: "#",
    code: (g) => `def solve(values):
${g ? "    if not values:\n        return 0.0\n" : ""}    return sum(values) / len(values)


if __name__ == "__main__":
    print(solve([4, 8, 15]))`,
  },
  {
    id: "java",
    name: "Java",
    file: "Solution.java",
    comment: "//",
    code: (g) => `public class Solution {
    static double solve(int[] values) {
${g ? "        if (values.length == 0) return 0.0;\n" : ""}        int sum = 0;
        for (int v : values) sum += v;
        return (double) sum / values.length;
    }

    public static void main(String[] args) {
        System.out.println(solve(new int[] {4, 8, 15}));
    }
}`,
  },
  {
    id: "c",
    name: "C",
    file: "solution.c",
    comment: "//",
    code: (g) => `#include <stdio.h>

double solve(const int *values, int count) {
${g ? "    if (count == 0) return 0.0;\n" : ""}    int sum = 0;
    for (int i = 0; i < count; i++) sum += values[i];
    return (double) sum / count;
}

int main(void) {
    int values[] = {4, 8, 15};
    printf("%f\\n", solve(values, 3));
    return 0;
}`,
  },
  {
    id: "cpp",
    name: "C++",
    file: "solution.cpp",
    comment: "//",
    code: (g) => `#include <iostream>
#include <numeric>
#include <vector>

double solve(const std::vector<int>& values) {
${g ? "    if (values.empty()) return 0.0;\n" : ""}    int sum = std::accumulate(values.begin(), values.end(), 0);
    return static_cast<double>(sum) / values.size();
}

int main() {
    std::cout << solve({4, 8, 15}) << std::endl;
    return 0;
}`,
  },
  {
    id: "javascript",
    name: "JavaScript",
    file: "solution.js",
    comment: "//",
    code: (g) => `function solve(values) {
${g ? "  if (values.length === 0) return 0;\n" : ""}  const sum = values.reduce((a, b) => a + b, 0);
  return sum / values.length;
}

console.log(solve([4, 8, 15]));`,
  },
  {
    id: "typescript",
    name: "TypeScript",
    file: "solution.ts",
    comment: "//",
    code: (g) => `function solve(values: number[]): number {
${g ? "  if (values.length === 0) return 0;\n" : ""}  const sum = values.reduce((a, b) => a + b, 0);
  return sum / values.length;
}

console.log(solve([4, 8, 15]));`,
  },
  {
    id: "go",
    name: "Go",
    file: "solution.go",
    comment: "//",
    code: (g) => `package main

import "fmt"

func solve(values []int) float64 {
${g ? "\tif len(values) == 0 {\n\t\treturn 0\n\t}\n" : ""}\tsum := 0
\tfor _, v := range values {
\t\tsum += v
\t}
\treturn float64(sum) / float64(len(values))
}

func main() {
\tfmt.Println(solve([]int{4, 8, 15}))
}`,
  },
  {
    id: "rust",
    name: "Rust",
    file: "solution.rs",
    comment: "//",
    code: (g) => `fn solve(values: &[i32]) -> f64 {
${g ? "    if values.is_empty() {\n        return 0.0;\n    }\n" : ""}    let sum: i32 = values.iter().sum();
    sum as f64 / values.len() as f64
}

fn main() {
    println!("{}", solve(&[4, 8, 15]));
}`,
  },
  {
    id: "csharp",
    name: "C#",
    file: "Solution.cs",
    comment: "//",
    code: (g) => `using System;
using System.Linq;

class Solution {
    static double Solve(int[] values) {
${g ? "        if (values.Length == 0) return 0.0;\n" : ""}        return (double) values.Sum() / values.Length;
    }

    static void Main() {
        Console.WriteLine(Solve(new[] {4, 8, 15}));
    }
}`,
  },
  {
    id: "kotlin",
    name: "Kotlin",
    file: "Solution.kt",
    comment: "//",
    code: (g) => `fun solve(values: List<Int>): Double {
${g ? "    if (values.isEmpty()) return 0.0\n" : ""}    return values.sum().toDouble() / values.size
}

fun main() {
    println(solve(listOf(4, 8, 15)))
}`,
  },
];

export function getLanguage(id: string): Language {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]!;
}

/** `step` is -1 before a run, 0-5 while that step is working, 6 when all are finished. */
export function statusOf(agent: AgentId, step: number): AgentStatus {
  if (step < 0) return "idle";
  if (agent === "tester") {
    if (step < 3) return "idle";
    if (step === 3 || step === 5) return "running";
    return step === 4 ? "failed" : "done";
  }
  const own = STEPS.indexOf(agent);
  if (step < own) return "idle";
  return step === own ? "running" : "done";
}

export type AgentOutput = { label: string; kind: "text" | "code"; body: string };

export function outputOf(
  agent: AgentId,
  step: number,
  task: string,
  languageId: string,
): AgentOutput | null {
  const lang = getLanguage(languageId);
  const header = `${lang.comment} Task: ${task.replace(/\s+/g, " ").trim()}\n`;
  switch (agent) {
    case "planner":
      if (step < 1) return null;
      return {
        label: "plan.md",
        kind: "text",
        body: `Task received:\n  "${task.trim()}"\n\nSteps\n  1. Clarify the inputs and the expected output.\n  2. Write a solve() function in ${lang.name}.\n  3. Cover edge cases: empty input, a single value, large values.\n  4. Add a small entry point that prints a sample result.\n  5. Hand over to review, then run the tests.`,
      };
    case "coder":
      if (step < 2) return null;
      return { label: lang.file, kind: "code", body: header + lang.code(step >= 5) };
    case "reviewer":
      if (step < 3) return null;
      return {
        label: "review.md",
        kind: "text",
        body: `Reviewed ${lang.file}\n\n  ✓ Syntax is valid ${lang.name}\n  ✓ Names are clear and the function does one thing\n  ✓ Logic matches the plan\n  ! Empty input is not handled — dividing by a count of zero\n\nVerdict: send to testing, with one issue flagged.`,
      };
    case "tester": {
      if (step < 4) return null;
      const first = `Run 1 — ${lang.file}\n\n  ✓ solve([4, 8, 15]) → 9\n  ✓ solve([7]) → 7\n  ✗ solve([]) → expected 0, got a division by zero error\n\n2 of 3 passed. Sent to the Debugging Agent.`;
      const second = `\n\nRun 2 — ${lang.file} (after the fix)\n\n  ✓ solve([4, 8, 15]) → 9\n  ✓ solve([7]) → 7\n  ✓ solve([]) → 0\n\n3 of 3 passed. Code is ready.`;
      return { label: "test-report.txt", kind: "text", body: step >= 6 ? first + second : first };
    }
    case "debugger":
      if (step < 5) return null;
      return {
        label: "fix.md",
        kind: "text",
        body: `Failing test: solve([])\n\nCause\n  The total is divided by the number of values, which is zero for empty input.\n\nFix\n  Return 0 early when there are no values.\n\nThe corrected ${lang.file} is back with the Coding Agent's output and has been sent for testing again.`,
      };
  }
}
