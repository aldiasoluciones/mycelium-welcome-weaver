import { queryOptions } from "@tanstack/react-query";
import { getBrain } from "./brain.functions";

export const brainQuery = queryOptions({ queryKey: ["brain"], queryFn: () => getBrain() });
export type Brain = Awaited<ReturnType<typeof getBrain>>;
