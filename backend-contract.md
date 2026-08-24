# Production Backend Contract

## POST /api/judge

Keep execution server-side. The browser must never receive privileged sandbox credentials.

Request:

```json
{
  "language": "java",
  "sourceCode": "...",
  "testCases": [],
  "limits": {
    "timeMs": 5000,
    "memoryKb": 256000,
    "network": false
  }
}
```

Response should separate compile, visible, hidden and edge results and include an edge category plus a short coaching hint.

## POST /api/design/evaluate

Input should contain `problemId`, the structured rubric, and the user's entities, relationships and assumptions.

Run deterministic checks first. Use the LLM only for qualitative coaching. The hard gate should remain deterministic.

## Sandbox requirements

Use Judge0, Piston, Sphere Engine or an equivalent isolated executor. Enforce timeout, memory, output-size, filesystem and network restrictions. Add rate limiting and kill processes that exceed limits.
