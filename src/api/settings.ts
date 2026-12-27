import { apiFetch } from "./client";
import type { EffectiveModelSettings } from "../types/api";
import type { ModelSettings, ModelSettingsDefaults, ModelSettingsPayload } from "../types/api";

const BASE = "/api/model-settings/";

export function getModelSettings(): Promise<ModelSettings[]> {
  return apiFetch<ModelSettings[]>(BASE);
}

export function createModelSetting(
  payload: ModelSettingsPayload,
): Promise<ModelSettings> {
  return apiFetch<ModelSettings>(BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateModelSetting(
  id: string,
  payload: Partial<ModelSettingsPayload>,
): Promise<ModelSettings> {
  return apiFetch<ModelSettings>(`${BASE}${id}/`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteModelSetting(id: string): Promise<void> {
  return apiFetch<void>(`${BASE}${id}/`, { method: "DELETE" });
}

export function getModelSettingsDefaults(
  modelName: string,
): Promise<ModelSettingsDefaults> {
  return apiFetch<ModelSettingsDefaults>(
    `${BASE}defaults/?ontology_model_name=${encodeURIComponent(modelName)}`,
  );
}

export function getEffectiveModelSettings(
  modelName: string,
): Promise<EffectiveModelSettings> {
  return apiFetch<EffectiveModelSettings>(
    `${BASE}effective/?ontology_model_name=${encodeURIComponent(modelName)}`,
  );
}
