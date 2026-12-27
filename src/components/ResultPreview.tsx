import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Input,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Tree,
  Typography,
} from "antd";
import type { TreeDataNode } from "antd";
import type { ColumnsType } from "antd/es/table";
import type {
  MatchInfo,
  OperationResult,
  ResultEdge,
  ResultVertex,
  TreeNode,
} from "../types/api";

interface Props {
  result: OperationResult;
  onSave: () => void;
}

function toTreeData(nodes: TreeNode[]): TreeDataNode[] {
  return nodes.map((node) => ({
    key: node.id,
    title: (
      <span>
        {node.label || node.name} <Tag>{node.vertex_type_name}</Tag>
      </span>
    ),
    children: toTreeData(node.children),
  }));
}

function formatScore(value: number): string {
  return value.toFixed(3);
}

export default function ResultPreview({ result, onSave }: Props) {
  const [vertexSearch, setVertexSearch] = useState("");
  const [vertexTypeFilter, setVertexTypeFilter] = useState<string | undefined>();
  const [edgeSearch, setEdgeSearch] = useState("");
  const [edgeTypeFilter, setEdgeTypeFilter] = useState<string | undefined>();

  const vertexLabels = useMemo(() => {
    const map = new Map<string, string>();
    for (const vertex of result.vertices) {
      map.set(vertex.id, vertex.label || vertex.name);
    }
    return map;
  }, [result.vertices]);

  const vertexTypeOptions = useMemo(
    () =>
      Array.from(
        new Map(
          result.vertices.map((vertex) => [
            vertex.vertex_type_id,
            { value: vertex.vertex_type_id, label: vertex.vertex_type_name },
          ]),
        ).values(),
      ),
    [result.vertices],
  );

  const edgeTypeOptions = useMemo(
    () =>
      Array.from(
        new Map(
          result.edges.map((edge) => [
            edge.relationship_type_id,
            { value: edge.relationship_type_id, label: edge.relationship_type_name },
          ]),
        ).values(),
      ),
    [result.edges],
  );

  const filteredVertices = useMemo(() => {
    const search = vertexSearch.trim().toLowerCase();
    return result.vertices.filter((vertex) => {
      if (vertexTypeFilter && vertex.vertex_type_id !== vertexTypeFilter) {
        return false;
      }
      if (!search) {
        return true;
      }
      return (
        (vertex.label || "").toLowerCase().includes(search) ||
        vertex.name.toLowerCase().includes(search) ||
        vertex.vertex_type_name.toLowerCase().includes(search)
      );
    });
  }, [result.vertices, vertexSearch, vertexTypeFilter]);

  const filteredEdges = useMemo(() => {
    const search = edgeSearch.trim().toLowerCase();
    return result.edges.filter((edge) => {
      if (edgeTypeFilter && edge.relationship_type_id !== edgeTypeFilter) {
        return false;
      }
      if (!search) {
        return true;
      }
      const sourceLabel = vertexLabels.get(edge.source_id) ?? edge.source_id;
      const targetLabel = vertexLabels.get(edge.target_id) ?? edge.target_id;
      return (
        sourceLabel.toLowerCase().includes(search) ||
        targetLabel.toLowerCase().includes(search) ||
        edge.name.toLowerCase().includes(search) ||
        edge.relationship_type_name.toLowerCase().includes(search)
      );
    });
  }, [result.edges, edgeSearch, edgeTypeFilter, vertexLabels]);

  const vertexColumns: ColumnsType<ResultVertex> = [
    {
      title: "Вершина",
      key: "label",
      render: (_value, record) => (
        <div>
          <div>{record.label || record.name}</div>
          <Typography.Text type="secondary">{record.name}</Typography.Text>
        </div>
      ),
    },
    {
      title: "Тип",
      dataIndex: "vertex_type_name",
      key: "vertex_type_name",
      render: (value: string) => <Tag>{value}</Tag>,
    },
    {
      title: "Источники",
      key: "sources",
      render: (_value, record) => `${record.sources.length}`,
    },
    {
      title: "Схожесть",
      dataIndex: "similarity",
      key: "similarity",
      render: (value: number) => formatScore(value),
    },
  ];

  const edgeColumns: ColumnsType<ResultEdge> = [
    {
      title: "Источник",
      key: "source",
      render: (_value, record) => vertexLabels.get(record.source_id) ?? record.source_id,
    },
    {
      title: "Цель",
      key: "target",
      render: (_value, record) => vertexLabels.get(record.target_id) ?? record.target_id,
    },
    {
      title: "Тип",
      dataIndex: "relationship_type_name",
      key: "relationship_type_name",
      render: (value: string) => <Tag>{value}</Tag>,
    },
    {
      title: "Имя",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Источники",
      key: "sources",
      render: (_value, record) => `${record.sources.length}`,
    },
  ];

  const matchColumns: ColumnsType<MatchInfo> = [
    { title: "Вершина A", dataIndex: "vertex_a_label", key: "vertex_a_label" },
    { title: "Вершина B", dataIndex: "vertex_b_label", key: "vertex_b_label" },
    {
      title: "σ",
      dataIndex: "score",
      key: "score",
      render: (value: number) => formatScore(value),
    },
    {
      title: "σ⁰",
      dataIndex: "initial_score",
      key: "initial_score",
      render: (value: number) => formatScore(value),
    },
    {
      title: "Тип",
      dataIndex: "kind",
      key: "kind",
      render: (value: string) => (
        <Tag color={value === "exact" ? "green" : "blue"}>{value}</Tag>
      ),
    },
  ];

  const verticesTab = (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <Space wrap>
        <Input.Search
          allowClear
          placeholder="Поиск по вершинам"
          value={vertexSearch}
          onChange={(event) => setVertexSearch(event.target.value)}
          style={{ width: 280 }}
        />
        <Select
          allowClear
          placeholder="Все типы"
          options={vertexTypeOptions}
          value={vertexTypeFilter}
          onChange={(value) => setVertexTypeFilter(value)}
          style={{ minWidth: 200 }}
        />
      </Space>
      <Table
        size="small"
        rowKey="id"
        columns={vertexColumns}
        dataSource={filteredVertices}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />
    </Space>
  );

  const edgesTab = (
    <Space orientation="vertical" style={{ width: "100%" }}>
      <Space wrap>
        <Input.Search
          allowClear
          placeholder="Поиск по связям"
          value={edgeSearch}
          onChange={(event) => setEdgeSearch(event.target.value)}
          style={{ width: 280 }}
        />
        <Select
          allowClear
          placeholder="Все типы связей"
          options={edgeTypeOptions}
          value={edgeTypeFilter}
          onChange={(value) => setEdgeTypeFilter(value)}
          style={{ minWidth: 200 }}
        />
      </Space>
      <Table
        size="small"
        rowKey="id"
        columns={edgeColumns}
        dataSource={filteredEdges}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />
    </Space>
  );

  const hierarchyTab =
    result.mode === "hierarchy" && result.tree ? (
      <Space orientation="vertical" style={{ width: "100%" }}>
        {result.warnings.length > 0 && (
          <Alert
            type="warning"
            showIcon
            message="Предупреждения"
            description={
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {result.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            }
          />
        )}
        <Tree
          showLine
          defaultExpandAll
          treeData={toTreeData(result.tree)}
        />
      </Space>
    ) : (
      verticesTab
    );

  const items = [
    {
      key: "vertices",
      label: result.mode === "hierarchy" ? "Структура" : "Вершины",
      children: hierarchyTab,
    },
    { key: "edges", label: "Связи", children: edgesTab },
    { key: "matches", label: "Сопоставления", children: (
      <Table
        size="small"
        rowKey={(record) => `${record.vertex_a_id}-${record.vertex_b_id}`}
        columns={matchColumns}
        dataSource={result.matches}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />
    ) },
  ];

  return (
    <Card
      title={`Результат: ${result.operation === "union" ? "объединение" : "пересечение"}`}
      extra={
        <Button type="primary" onClick={onSave}>
          Сохранить как онтологию
        </Button>
      }
    >
      <Space wrap size="large" style={{ marginBottom: 16 }}>
        <Statistic title="Режим" value={result.mode === "hierarchy" ? "Иерархия" : "Плоский"} />
        <Statistic title="Вершин" value={result.stats.vertices ?? result.vertices.length} />
        <Statistic title="Связей" value={result.stats.edges ?? result.edges.length} />
        <Statistic
          title="Точных совпадений"
          value={result.stats.exact_matches ?? 0}
        />
        <Statistic
          title="SF-совпадений"
          value={result.stats.similar_matches ?? 0}
        />
      </Space>
      {result.mode === "flat" && result.warnings.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Предупреждения"
          description={result.warnings.join("; ")}
        />
      )}
      <Tabs items={items} />
    </Card>
  );
}
