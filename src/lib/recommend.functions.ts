import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { pickMovies } from "./recommend.server";

export const recommendMovies = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ mood: z.string().trim().min(1).max(300) }).parse(d))
  .handler(async ({ data }) => pickMovies(data.mood));
