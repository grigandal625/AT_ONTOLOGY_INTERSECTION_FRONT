import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { getErrorMessage } from "../api/client";
import { getModelRelationshipTypes, getModelVertexTypes, getModels } from "../api/models";
import {
  createModelSetting,
  deleteModelSetting,
  getModelSettings,
  getModelSettingsDefaults,
  updateModelSetting,
} from "../api/settings";
import type {
  ModelSettings,
  ModelSettingsDefaults,
  OntologyModel,
  TypeOption,
} from "../types/api";

export default function SettingsPage() {
  const [models, setModels] = useState<OntologyModel[]>([]);
  const [settingsList, setSettingsList] = useState<ModelSettings[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | undefined>();
  const [vertexTypes, setVertexTypes] = useState<TypeOption[]>([]);
  const [relationshipTypes, setRelationshipTypes] = useState<TypeOption[]>([]);
  const [defaults, setDefaults] = useState<ModelSettingsDefaults | null>(null);
  const [vertexTypeIds, setVertexTypeIds] = useState<string[]>([]);
  const [relationshipTypeIds, setRelationshipTypeIds] = useState<string[]>([]);
  const [hierarchyId, setHierarchyId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadSettings = async () => {
    const items = await getModelSettings();
    setSettingsList(items);
    return items;
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([getModels(), getModelSettings()])
      .then(([modelItems, settingItems]) => {
        if (!cancelled) {
          setModels(modelItems);
          setSettingsList(settingItems);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleModelChange = async (value: string) => {
    setSelectedModel(value);
    setError(null);
    setSuccess(null);
    try {
      const [modelRecord, vertexOptions, relationshipOptions, defaultsData] =
        await Promise.all([
          getModelSettings(),
          getModelVertexTypes(
            models.find((model) => model.name === value)?.id ?? "",
          ),
          getModelRelationshipTypes(
            models.find((model) => model.name === value)?.id ?? "",
          ),
          getModelSettingsDefaults(value),
        ]);
      setSettingsList(modelRecord);
      setVertexTypes(vertexOptions);
      setRelationshipTypes(relationshipOptions);
      setDefaults(defaultsData);
      const existing = modelRecord.find(
        (item) => item.ontology_model_name === value,
      );
      if (existing) {
        setEditingId(existing.id);
        setVertexTypeIds(existing.vertex_type_ids);
        setRelationshipTypeIds(existing.relationship_type_ids);
        setHierarchyId(existing.hierarchy_relationship_type_id);
      } else {
        setEditingId(null);
        setVertexTypeIds(defaultsData.vertex_type_ids);
        setRelationshipTypeIds(defaultsData.relationship_type_ids);
        setHierarchyId(defaultsData.hierarchy_relationship_type_id);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSave = async () => {
    if (!selectedModel) {
      return;
    }
    setError(null);
    setSuccess(null);
    const payload = {
      ontology_model_name: selectedModel,
      vertex_type_ids: vertexTypeIds,
      relationship_type_ids: relationshipTypeIds,
      hierarchy_relationship_type_id: hierarchyId,
    };
    try {
      const saved = editingId
        ? await updateModelSetting(editingId, payload)
        : await createModelSetting(payload);
      setEditingId(saved.id);
      await loadSettings();
      setSuccess(`Настройки модели «${selectedModel}» сохранены`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteModelSetting(id);
      const items = await loadSettings();
      if (selectedModel) {
        const existing = items.find(
          (item) => item.ontology_model_name === selectedModel,
        );
        setEditingId(existing?.id ?? null);
        if (!existing && defaults) {
          setVertexTypeIds(defaults.vertex_type_ids);
          setRelationshipTypeIds(defaults.relationship_type_ids);
          setHierarchyId(defaults.hierarchy_relationship_type_id);
        }
      }
      setSuccess("Настройки удалены");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const columns: ColumnsType<ModelSettings> = [
    { title: "Модель", dataIndex: "ontology_model_name", key: "ontology_model_name" },
    {
      title: "Типов вершин",
      key: "vertex_types_count",
      render: (_value, record) => `${record.vertex_type_ids.length}`,
    },
    {
      title: "Иерархия",
      key: "hierarchy",
      render: (_value, record) =>
        record.hierarchy_relationship_type_id ? (
          <Tag color="blue">
            {record.hierarchy_relationship_type?.name ??
              record.hierarchy_relationship_type_id}
          </Tag>
        ) : (
          <Tag>плоский режим</Tag>
        ),
    },
    {
      title: "Действия",
      key: "actions",
      render: (_value, record) => (
        <Space>
          <Button
            size="small"
            onClick={() => {
              void handleModelChange(record.ontology_model_name);
            }}
          >
            Открыть
          </Button>
          <Popconfirm
            title="Удалить настройки?"
            onConfirm={() => {
              void handleDelete(record.id);
            }}
          >
            <Button size="small" danger>
              Удалить
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const typeOptions = (items: TypeOption[]) =>
    items.map((item) => ({
      value: item.id,
      label: `${item.name}${item.label ? ` — ${item.label}` : ""} (${item.model_name})`,
    }));

  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Card title="Настройки моделей онтологий">
        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          <Alert
            type="info"
            showIcon
            message="Сохранение и удаление настроек доступно только суперпользователю (токен должен быть установлен)."
          />
          {error && (
            <Alert
              type="error"
              showIcon
              closable
              message={error}
              onClose={() => setError(null)}
            />
          )}
          {success && (
            <Alert
              type="success"
              showIcon
              closable
              message={success}
              onClose={() => setSuccess(null)}
            />
          )}
          <div>
            <Typography.Text strong>Модель онтологии</Typography.Text>
            <Select
              style={{ width: "100%", marginTop: 4 }}
              placeholder="Выберите модель"
              options={models.map((model) => ({
                value: model.name,
                label: `${model.name}${model.label ? ` — ${model.label}` : ""}`,
              }))}
              value={selectedModel}
              onChange={(value: string) => void handleModelChange(value)}
            />
          </div>
          {selectedModel && (
            <>
              <div>
                <Typography.Text strong>Типы вершин</Typography.Text>
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: "100%", marginTop: 4 }}
                  placeholder="Выберите типы вершин"
                  options={typeOptions(vertexTypes)}
                  value={vertexTypeIds}
                  onChange={(values: string[]) => setVertexTypeIds(values)}
                />
              </div>
              <div>
                <Typography.Text strong>Типы связей</Typography.Text>
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: "100%", marginTop: 4 }}
                  placeholder="Пусто — все типы семейства модели"
                  options={typeOptions(relationshipTypes)}
                  value={relationshipTypeIds}
                  onChange={(values: string[]) => setRelationshipTypeIds(values)}
                />
              </div>
              <div>
                <Typography.Text strong>Тип иерархической связи</Typography.Text>
                <Select
                  allowClear
                  style={{ width: "100%", marginTop: 4 }}
                  placeholder="Нет (плоский режим)"
                  options={typeOptions(relationshipTypes)}
                  value={hierarchyId ?? undefined}
                  onChange={(value?: string) => setHierarchyId(value ?? null)}
                />
              </div>
              <Space>
                <Button type="primary" onClick={() => void handleSave()}>
                  Сохранить
                </Button>
                <Button
                  onClick={() => {
                    if (defaults) {
                      setVertexTypeIds(defaults.vertex_type_ids);
                      setRelationshipTypeIds(defaults.relationship_type_ids);
                      setHierarchyId(defaults.hierarchy_relationship_type_id);
                    }
                  }}
                  disabled={!defaults}
                >
                  Сбросить к умолчаниям
                </Button>
                {editingId && (
                  <Popconfirm
                    title="Удалить настройки?"
                    onConfirm={() => {
                      void handleDelete(editingId);
                    }}
                  >
                    <Button danger>Удалить</Button>
                  </Popconfirm>
                )}
              </Space>
            </>
          )}
        </Space>
      </Card>
      <Card title="Сохранённые настройки">
        <Table
          size="small"
          rowKey="id"
          columns={columns}
          dataSource={settingsList}
          pagination={false}
        />
      </Card>
    </Space>
  );
}
