import { apiFetch } from "./client";
import type { OntologyModel } from "../types/api";
import type { PropertyOption, TypeOption } from "../types/api";

export function getModels(): Promise<OntologyModel[]> {
  return apiFetch<OntologyModel[]>("/api/ontology-models/");
}

export function getModelVertexTypes(modelId: string): Promise<TypeOption[]> {
  return apiFetch<TypeOption[]>(`/api/ontology-models/${modelId}/vertex-types/`);
}

export function getModelRelationshipTypes(modelId: string): Promise<TypeOption[]> {
  return apiFetch<TypeOption[]>(
    `/api/ontology-models/${modelId}/relationship-types/`,
  );
}

export function getModelVertexTypeProperties(
  modelId: string,
  typeId: string,
): Promise<PropertyOption[]> {
  return apiFetch<PropertyOption[]>(
    `/api/ontology-models/${modelId}/vertex-types/${typeId}/properties/`,
  );
}
