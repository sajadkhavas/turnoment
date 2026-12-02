import { z } from "zod";

const competitor = z.object({ registrationId: z.string().uuid(), name: z.string() }).nullable();
const entrySchema = z.object({
  id: z.string().uuid(),
  placement: z.boolean(),
  stationId: z.string().nullable().optional(),
  stationCode: z.string().nullable().optional(),
  refereeId: z.string().nullable().optional(),
  refereeName: z.string().nullable().optional(),
  paused: z.boolean().optional(),
  sideA: competitor,
  sideB: competitor,
  state: z.enum(["scheduled", "live", "completed", "cancelled"]),
  scoreA: z.number().nullable(),
  scoreB: z.number().nullable(),
  winnerRegistrationId: z.string().nullable(),
  matchId: z.string().nullable(),
  matchState: z.string().nullable(),
  revision: z.string().nullable(),
  minScore: z.number().int().optional(),
  maxScore: z.number().int().nullable().optional(),
});
export const bracketSchema = z.object({
  rounds: z.array(
    z.object({ number: z.number(), title: z.string(), matches: z.array(entrySchema) }),
  ),
  standings: z.object({
    complete: z.boolean(),
    places: z.array(
      z.object({ place: z.number(), registrationId: z.string(), playerId: z.string() }),
    ),
  }),
});
export const participantsSchema = z.object({
  items: z.array(
    z.object({
      registrationId: z.string(),
      userId: z.string(),
      name: z.string(),
      teamName: z.string(),
      checkedIn: z.boolean(),
      status: z.string(),
    }),
  ),
});
