import { createHttpApi } from "./http";
import { mockApi } from "./mock";

const base = import.meta.env.VITE_API_BASE?.trim() ?? "";

export const api = base ? createHttpApi(base) : mockApi;

export const demoOtp = base ? null : "482916";

export { ApiError } from "./contract";
