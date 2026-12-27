import {
  Alert,
  Card,
  Col,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type {
  SelectionOntologyStats,
  SelectionRelationshipTypeCount,
  SelectionStats,
  SelectionVertexTypeCount,
} from "../types/api";

interface Props {
  stats: SelectionStats | null;
  loading: boolean;
}

const vertexColumns: ColumnsType<SelectionVertexTypeCount> = [
  { title: "Тип вершины", dataIndex: "vertex_type_name", key: "vertex_type_name" },
  { title: "Модель", dataIndex: "model_name", key: "model_name" },
  { title: "Количество", dataIndex: "count", key: "count" },
];

const relationshipColumns: ColumnsType<SelectionRelationshipTypeCount> = [
  {
    title: "Тип связи",
    dataIndex: "relationship_type_name",
    key: "relationship_type_name",
  },
  { title: "Модель", dataIndex: "model_name", key: "model_name" },
  { title: "Количество", dataIndex: "count", key: "count" },
];

const ontologyColumns: ColumnsType<SelectionOntologyStats> = [
  { title: "Онтология", dataIndex: "ontology_name", key: "ontology_name" },
  { title: "Вершин", dataIndex: "vertices", key: "vertices" },
  { title: "Связей", dataIndex: "relationships", key: "relationships" },
];

export default function SelectionStatsPanel({ stats, loading }: Props) {
  return (
    <Card
      size="small"
      title="Сводка по выбранным онтологиям"
      loading={loading}
    >
      {!stats ? (
        <Spin spinning={loading}>
          <Typography.Text type="secondary">
            Выберите онтологии, чтобы увидеть количество вершин и связей.
          </Typography.Text>
        </Spin>
      ) : (
        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          {stats.exceeds && (
            <Alert
              type="error"
              showIcon
              message="Превышен лимит элементов операции"
              description={
                <div>
                  {stats.exceeded.map((item) => (
                    <div key={item.kind}>
                      {item.kind === "vertices" ? "Вершин" : "Связей"}:{" "}
                      {item.count} при допустимом максимуме {item.limit}
                    </div>
                  ))}
                  <div style={{ marginTop: 6 }}>
                    Сузьте набор типов вершин/связей в настройках модели или
                    выберите меньше онтологий — кнопка «Вычислить» будет
                    недоступна.
                  </div>
                </div>
              }
            />
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Statistic
                title="Всего вершин"
                value={stats.totals.vertices}
                suffix={`/ ${stats.limits.max_vertices}`}
                valueStyle={{
                  color: stats.exceeds &&
                    stats.totals.vertices > stats.limits.max_vertices
                    ? "#cf1322"
                    : undefined,
                }}
              />
            </Col>
            <Col span={12}>
              <Statistic
                title="Всего связей"
                value={stats.totals.relationships}
                suffix={`/ ${stats.limits.max_relationships}`}
                valueStyle={{
                  color: stats.exceeds &&
                    stats.totals.relationships > stats.limits.max_relationships
                    ? "#cf1322"
                    : undefined,
                }}
              />
            </Col>
          </Row>
          <div>
            <Typography.Text strong>По типам вершин</Typography.Text>
            <Table
              size="small"
              rowKey="vertex_type_id"
              columns={vertexColumns}
              dataSource={stats.by_vertex_type}
              pagination={false}
              style={{ marginTop: 6 }}
            />
          </div>
          <div>
            <Typography.Text strong>По типам связей</Typography.Text>
            <Table
              size="small"
              rowKey="relationship_type_id"
              columns={relationshipColumns}
              dataSource={stats.by_relationship_type}
              pagination={false}
              style={{ marginTop: 6 }}
            />
          </div>
          <div>
            <Typography.Text strong>По онтологиям</Typography.Text>
            <Table
              size="small"
              rowKey="ontology_id"
              columns={ontologyColumns}
              dataSource={stats.per_ontology}
              pagination={false}
              style={{ marginTop: 6 }}
            />
          </div>
        </Space>
      )}
    </Card>
  );
}
