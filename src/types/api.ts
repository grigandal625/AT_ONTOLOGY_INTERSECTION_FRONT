export interface OntologyModel {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  compatible?: boolean;
}

export interface TypeOption {
  id: string;
  name: string;
  label: string | null;
  model_name: string;
}

export interface PropertyOption {
  id: string;
  name: string;
  label: string | null;
  model_name: string;
}

export interface OntologyListItem {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  is_public: boolean;
  imports: { id: string; name: string }[];
}

export interface OntologyLists {
  public: OntologyListItem[];
  personal: OntologyListItem[];
}

export interface ModelSettingsPayload {
  ontology_model_name: string;
  vertex_type_ids: string[];
  relationship_type_ids: string[];
  hierarchy_relationship_type_id: string | null;
}

export interface ModelSettings extends ModelSettingsPayload {
  id: string;
  vertex_types: TypeOption[];
  relationship_types: TypeOption[];
  hierarchy_relationship_type: TypeOption | null;
  created_at: string;
  updated_at: string;
}

export interface ModelSettingsDefaults {
  ontology_model_name: string;
  vertex_type_ids: string[];
  relationship_type_ids: string[];
  hierarchy_relationship_type_id: string | null;
  hierarchy_relationship_type: TypeOption | null;
  vertex_types: TypeOption[];
  relationship_types: TypeOption[];
}

export interface EffectiveModelSettings {
  ontology_model_name: string;
  vertex_type_ids: string[];
  relationship_type_ids: string[];
  effective_relationship_type_ids: string[];
  hierarchy_relationship_type_id: string | null;
  hierarchy_relationship_type_name: string | null;
  mode: "hierarchy" | "flat";
  vertex_types: TypeOption[];
  relationship_types: TypeOption[];
}

export interface PropertySelectionItem {
  vertex_type_id: string;
  property_definition_ids: string[];
}

export interface SelectionVertexTypeCount {
  vertex_type_id: string;
  vertex_type_name: string;
  model_name: string;
  count: number;
}

export interface SelectionRelationshipTypeCount {
  relationship_type_id: string;
  relationship_type_name: string;
  model_name: string;
  count: number;
}

export interface SelectionOntologyStats {
  ontology_id: string;
  ontology_name: string;
  vertices: number;
  relationships: number;
}

export interface SelectionLimitExceeded {
  kind: string;
  count: number;
  limit: number;
}

export interface SelectionStats {
  mode: "hierarchy" | "flat";
  limits: { max_vertices: number; max_relationships: number };
  totals: { vertices: number; relationships: number };
  by_vertex_type: SelectionVertexTypeCount[];
  by_relationship_type: SelectionRelationshipTypeCount[];
  per_ontology: SelectionOntologyStats[];
  exceeds: boolean;
  exceeded: SelectionLimitExceeded[];
}

export interface PreviewPayload {
  ontology_model_name: string;
  ontology_ids: string[];
  property_selection?: PropertySelectionItem[];
  min_score?: number;
  intersection_edge_mode?: "common" | "induced";
}

export interface SavePayload extends PreviewPayload {
  name: string;
  label?: string | null;
  description?: string | null;
  is_public?: boolean;
}

export interface ResultSource {
  ontology_id: string;
  entity_id: string;
}

export interface ResultVertex {
  id: string;
  name: string;
  label: string | null;
  vertex_type_id: string;
  vertex_type_name: string;
  similarity: number;
  sources: ResultSource[];
}

export interface ResultEdge {
  id: string;
  source_id: string;
  target_id: string;
  relationship_type_id: string;
  relationship_type_name: string;
  name: string;
  label: string | null;
  sources: ResultSource[];
}

export interface MatchInfo {
  vertex_a_id: string;
  vertex_b_id: string;
  vertex_a_label: string;
  vertex_b_label: string;
  score: number;
  initial_score: number;
  kind: string;
}

export interface TreeNode {
  id: string;
  name: string;
  label: string | null;
  vertex_type_id: string;
  vertex_type_name: string;
  children: TreeNode[];
}

export interface OperationResult {
  operation: "union" | "intersection";
  mode: "hierarchy" | "flat";
  hierarchy_relationship_type_id: string | null;
  hierarchy_relationship_type_name: string | null;
  vertices: ResultVertex[];
  edges: ResultEdge[];
  matches: MatchInfo[];
  tree: TreeNode[] | null;
  stats: Record<string, number>;
  warnings: string[];
}

export interface SavedOntology {
  id: string;
  name: string;
  label: string | null;
  description: string | null;
  is_public: boolean;
  imports: { id: string; name: string }[];
  vertices_count?: number;
  relationships_count?: number;
}
