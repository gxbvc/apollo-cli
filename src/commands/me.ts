import { apiGet } from "../api.js";
import { outputOk, outputError } from "../output.js";

export async function me() {
  try {
    const res = await apiGet("/users/search");
    outputOk(res);
  } catch (e: any) {
    outputError(e.message);
  }
}
