import { API_VERSION } from "@/lib/api";

const errorRef = { $ref: "#/components/schemas/Error" };
const err = (description: string) => ({
  description,
  content: { "application/json": { schema: errorRef } },
});
const codeParam = {
  name: "code",
  in: "path",
  required: true,
  description: "6-character poll code, e.g. `a1b2c3`.",
  schema: { type: "string", pattern: "^[a-f0-9]{6}$" },
};
const pollResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: { data: { $ref: "#/components/schemas/Poll" } },
      },
    },
  },
});

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Owambe Polls API",
    version: "1.0.0",
    description:
      "Create live polls, collect one vote per browser, and read results in real time.\n\n" +
      "**Envelope:** success responses are `{ data, meta? }`; errors are `{ error: { code, message, details? }, requestId }`.\n" +
      "**Auth:** hosts authenticate with a Supabase session cookie or `Authorization: Bearer <access token>`. Voting and reading are public.\n" +
      "**Voting:** the server issues a `voter_id` cookie on your first vote; one vote per browser per poll.",
  },
  servers: [{ url: `/api/${API_VERSION}` }],
  tags: [
    { name: "System" },
    { name: "Polls", description: "Host operations and public reads" },
    { name: "Votes", description: "Public voting" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Service health check",
        operationId: "getHealth",
        responses: { "200": { description: "Service is up" }, "503": err("Database unreachable") },
      },
    },
    "/polls": {
      get: {
        tags: ["Polls"],
        summary: "List my polls",
        operationId: "listPolls",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: {
          "200": {
            description: "Polls owned by the caller, newest first",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/Poll" } },
                    meta: { type: "object", properties: { count: { type: "integer" } } },
                  },
                },
              },
            },
          },
          "401": err("Not logged in"),
        },
      },
      post: {
        tags: ["Polls"],
        summary: "Create a poll",
        description: "The database assigns `owner_id` and the share `code`. Do not send them.",
        operationId: "createPoll",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CreatePoll" } } },
        },
        responses: {
          "201": pollResponse("Poll created"),
          "401": err("Not logged in"),
          "422": err("Validation error"),
        },
      },
    },
    "/polls/{code}": {
      get: {
        tags: ["Polls"],
        summary: "Get a poll with live results",
        operationId: "getPoll",
        parameters: [codeParam],
        responses: { "200": pollResponse("The poll"), "404": err("Unknown code") },
      },
      patch: {
        tags: ["Polls"],
        summary: "Open or close a poll",
        operationId: "updatePoll",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [codeParam],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/UpdatePoll" } } },
        },
        responses: {
          "200": pollResponse("Updated poll"),
          "401": err("Not logged in"),
          "403": err("Not the host of this poll"),
          "404": err("Unknown code"),
        },
      },
      delete: {
        tags: ["Polls"],
        summary: "Delete a poll",
        operationId: "deletePoll",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [codeParam],
        responses: {
          "204": { description: "Deleted" },
          "401": err("Not logged in"),
          "403": err("Not the host of this poll"),
          "404": err("Unknown code"),
        },
      },
    },
    "/polls/{code}/results": {
      get: {
        tags: ["Polls"],
        summary: "Get results only",
        operationId: "getResults",
        parameters: [codeParam],
        responses: { "200": { description: "Option counts" }, "404": err("Unknown code") },
      },
    },
    "/polls/{code}/votes": {
      post: {
        tags: ["Votes"],
        summary: "Cast a vote",
        description:
          "Public. One vote per browser per poll (enforced by `unique (poll_id, voter_id)`). Closed polls reject votes through row-level security.",
        operationId: "castVote",
        parameters: [codeParam],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CastVote" } } },
        },
        responses: {
          "201": pollResponse("Vote recorded; returns updated poll"),
          "404": err("Unknown code"),
          "409": err("`already_voted` or `poll_closed`"),
          "422": err("Option does not belong to this poll"),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", description: "Supabase access token (JWT)" },
      cookieAuth: { type: "apiKey", in: "cookie", name: "sb-access-token" },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["error", "requestId"],
        properties: {
          error: {
            type: "object",
            required: ["code", "message"],
            properties: {
              code: { type: "string", example: "poll_closed" },
              message: { type: "string" },
              details: {},
            },
          },
          requestId: { type: "string", format: "uuid" },
        },
      },
      CreatePoll: {
        type: "object",
        required: ["question", "options"],
        properties: {
          question: { type: "string", minLength: 1, maxLength: 120, example: "Jollof: smoky or party?" },
          options: {
            type: "array",
            minItems: 2,
            maxItems: 8,
            items: { type: "string", minLength: 1, maxLength: 60 },
            example: ["Smoky", "Party"],
          },
        },
      },
      UpdatePoll: {
        type: "object",
        required: ["isOpen"],
        properties: { isOpen: { type: "boolean" } },
      },
      CastVote: {
        type: "object",
        required: ["optionId"],
        properties: { optionId: { type: "integer", example: 12 } },
      },
      Option: {
        type: "object",
        properties: {
          id: { type: "integer" },
          label: { type: "string" },
          position: { type: "integer" },
          votes: { type: "integer", minimum: 0 },
        },
      },
      Poll: {
        type: "object",
        properties: {
          id: { type: "integer" },
          code: { type: "string", example: "a1b2c3" },
          question: { type: "string" },
          isOpen: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          totalVotes: { type: "integer" },
          options: { type: "array", items: { $ref: "#/components/schemas/Option" } },
          links: {
            type: "object",
            properties: {
              self: { type: "string" },
              results: { type: "string" },
              vote: { type: "string" },
              present: { type: "string" },
            },
          },
        },
      },
    },
  },
} as const;
