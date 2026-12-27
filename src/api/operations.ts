import { apiFetch } from "./client";
import type { OperationResult } from "../types/api";
import type { PreviewPayload, SavePayload, SavedOntology } from "../types/api";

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
