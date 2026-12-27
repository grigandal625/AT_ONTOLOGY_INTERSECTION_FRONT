import { apiFetch } from "./client";
import type { OntologyLists } from "../types/api";

export function getOntologies(modelName?: string): Promise<OntologyLists> {
  const params = new URLSearchParams();
  if (modelName) {
    params.set("models", modelName);
  }
  const query = params.toString();
  return apiFetch<OntologyLists>(`/api/ontologies/${query ? `?${query}` : ""}`);
}
