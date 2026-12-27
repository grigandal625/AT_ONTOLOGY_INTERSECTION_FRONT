import { apiFetch } from "./client";
import type { OperationResult } from "../types/api";
import type {
  PreviewPayload,
  SavePayload,
  SavedOntology,
  SelectionStats,
} from "../types/api";

export function getSelectionStats(payload: {
  ontology_model_name: string;
  ontology_ids: string[];
}): Promise<SelectionStats> {
  return apiFetch<SelectionStats>("/api/selection-stats/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function previewOperation(
  payload: PreviewPayload,
): Promise<OperationResult> {
  return apiFetch<OperationResult>("/api/preview/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveOperation(payload: SavePayload): Promise<SavedOntology> {
  return apiFetch<SavedOntology>("/api/save/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
