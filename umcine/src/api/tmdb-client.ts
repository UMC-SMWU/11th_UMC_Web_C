import ky from "ky";
import { env } from "../config/env";

export const tmdbClient = ky.create({
  baseUrl: (env.tmdbApiBaseUrl || "https://api.themoviedb.org/3") + "/",
  headers: { Authorization: "Bearer " + env.tmdbAccessToken },
});
