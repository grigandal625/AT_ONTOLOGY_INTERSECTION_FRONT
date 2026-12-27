import { Card, Select, Typography } from "antd";
import type { PropertyOption, PropertySelectionItem, TypeOption } from "../types/api";

interface Props {
  vertexTypes: TypeOption[];
  propertiesByType: Record<string, PropertyOption[]>;
  value: PropertySelectionItem[];
  onChange: (value: PropertySelectionItem[]) => void;
}

export default function PropertySelection({
  vertexTypes,
  propertiesByType,
  value,
  onChange,
}: Props) {
  return (
    <Card size="small" title="Свойства для сопоставления">
      <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
        Для каждого типа вершины выберите свойства, значения которых учитывать в
        Similarity Flooding. Пусто — свойства не учитываются.
      </Typography.Paragraph>
      {vertexTypes.length === 0 ? (
        <Typography.Text type="secondary">Нет доступных типов вершин</Typography.Text>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {vertexTypes.map((vertexType) => {
            const selected =
              value.find((item) => item.vertex_type_id === vertexType.id)
                ?.property_definition_ids ?? [];
            const options = (propertiesByType[vertexType.id] ?? []).map(
              (property) => ({
                value: property.id,
                label: `${property.name}${property.label ? ` — ${property.label}` : ""} (${property.model_name})`,
              }),
            );
            return (
              <div key={vertexType.id}>
                <Typography.Text strong>
                  {vertexType.name} ({vertexType.model_name})
                </Typography.Text>
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: "100%", marginTop: 4 }}
                  placeholder="Не учитывать свойства"
                  options={options}
                  value={selected}
                  onChange={(ids: string[]) => {
                    const next = value.filter(
                      (item) => item.vertex_type_id !== vertexType.id,
                    );
                    if (ids.length > 0) {
                      next.push({
                        vertex_type_id: vertexType.id,
                        property_definition_ids: ids,
                      });
                    }
                    onChange(next);
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
