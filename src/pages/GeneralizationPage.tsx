import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  InputNumber,
  List,
  Radio,
  Select,
  Space,
  Typography,
} from "antd";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { getErrorMessage } from "../api/client";
import { getAuthToken } from "../api/client";
import { getModels } from "../api/models";
import { getOntologies } from "../api/ontologies";
import { getEffectiveModelSettings } from "../api/settings";
import { getModelVertexTypeProperties } from "../api/models";
import {
  getSelectionStats,
  previewOperation,
  saveOperation,
} from "../api/operations";
import PropertySelection from "../components/PropertySelection";
import ResultPreview from "../components/ResultPreview";
import SaveOntologyModal from "../components/SaveOntologyModal";
import SelectionStatsPanel from "../components/SelectionStatsPanel";
import type { SaveOntologyFormValues } from "../components/SaveOntologyModal";
import {
  reset,
  setError,
  setLoading,
  setResult,
} from "../redux/operationSlice";
import type { RootState } from "../redux/store";
import type {
  EffectiveModelSettings,
  OntologyListItem,
  OntologyLists,
  OntologyModel,
  PreviewPayload,
  PropertyOption,
  PropertySelectionItem,
  SelectionStats,
} from "../types/api";

export default function GeneralizationPage() {
  const dispatch = useDispatch();
  const { result, loading, error } = useSelector(
    (state: RootState) => state.operation,
  );

  const [models, setModels] = useState<OntologyModel[]>([]);
  const [modelName, setModelName] = useState<string | undefined>();
  const [effective, setEffective] = useState<EffectiveModelSettings | null>(null);
  const [propertiesByType, setPropertiesByType] = useState<
    Record<string, PropertyOption[]>
  >({});
  const [ontologies, setOntologies] = useState<OntologyLists>({
    public: [],
    personal: [],
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [propertySelection, setPropertySelection] = useState<
    PropertySelectionItem[]
  >([]);
  const [minScore, setMinScore] = useState<number | null>(null);
  const [edgeMode, setEdgeMode] = useState<"induced" | "common">("induced");
  const [selectionStats, setSelectionStats] = useState<SelectionStats | null>(
    null,
  );
  const [statsLoading, setStatsLoading] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savedInfo, setSavedInfo] = useState<{ id: string; name: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    getModels()
      .then((items) => {
        if (!cancelled) {
          setModels(items);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          dispatch(setError(getErrorMessage(err)));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!modelName || selectedIds.length === 0) {
      return;
    }
    let cancelled = false;
    getSelectionStats({
      ontology_model_name: modelName,
      ontology_ids: selectedIds,
    })
      .then((stats) => {
        if (!cancelled) {
          setSelectionStats(stats);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSelectionStats(null);
          dispatch(setError(getErrorMessage(err)));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setStatsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [modelName, selectedIds, dispatch]);

  const allOntologies = useMemo(
    () => [
      ...ontologies.public.map((item) => ({ item, personal: false })),
      ...ontologies.personal.map((item) => ({ item, personal: true })),
    ],
    [ontologies],
  );

  const ontologyById = useMemo(() => {
    const map = new Map<string, OntologyListItem>();
    for (const { item } of allOntologies) {
      map.set(item.id, item);
    }
    return map;
  }, [allOntologies]);

  const handleModelChange = async (value: string) => {
    setModelName(value);
    setSelectedIds([]);
    setPropertySelection([]);
    setSelectionStats(null);
    setStatsLoading(false);
    setSavedInfo(null);
    setEffective(null);
    setPropertiesByType({});
    dispatch(reset());
    const selectedModel = models.find((model) => model.name === value);
    if (!selectedModel) {
      dispatch(setError(`Модель онтологии «${value}» не найдена в списке`));
      return;
    }
    try {
      const effectiveSettings = await getEffectiveModelSettings(value);
      setEffective(effectiveSettings);
      const [lists, ...propsLists] = await Promise.all([
        getOntologies(value),
        ...effectiveSettings.vertex_types.map((vertexType) =>
          getModelVertexTypeProperties(selectedModel.id, vertexType.id),
        ),
      ]);
      setOntologies(lists);
      const nextProperties: Record<string, PropertyOption[]> = {};
      effectiveSettings.vertex_types.forEach((vertexType, index) => {
        nextProperties[vertexType.id] = propsLists[index] as PropertyOption[];
      });
      setPropertiesByType(nextProperties);
    } catch (err) {
      dispatch(setError(getErrorMessage(err)));
    }
  };

  const moveSelected = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedIds.length) {
      return;
    }
    const next = [...selectedIds];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setSelectedIds(next);
  };

  const buildPayload = (): PreviewPayload | null => {
    if (!modelName) {
      return null;
    }
    return {
      ontology_model_name: modelName,
      ontology_ids: selectedIds,
      property_selection: propertySelection,
      min_score: minScore ?? undefined,
      intersection_edge_mode: edgeMode,
    };
  };

  const handleCompute = async () => {
    const payload = buildPayload();
    if (!payload) {
      return;
    }
    dispatch(setLoading(true));
    dispatch(setError(null));
    setSavedInfo(null);
    try {
      const preview = await previewOperation(payload);
      dispatch(setResult(preview));
    } catch (err) {
      dispatch(setError(getErrorMessage(err)));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleSave = async (values: SaveOntologyFormValues) => {
    const payload = buildPayload();
    if (!payload) {
      throw new Error("Не выбрана модель онтологии");
    }
    const saved = await saveOperation({
      ...payload,
      name: values.name,
      label: values.label ?? null,
      description: values.description ?? null,
      is_public: values.is_public,
    });
    setSavedInfo({ id: saved.id, name: saved.name });
    setSaveOpen(false);
  };

  const ontologyOptions = allOntologies.map(({ item, personal }) => ({
    value: item.id,
    label: `${item.name}${item.label ? ` — ${item.label}` : ""}${personal ? " (личная)" : ""}`,
  }));

  return (
    <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
      <Card title="Пересечение онтологий">
        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          {error && (
            <Alert
              type="error"
              showIcon
              closable
              message={error}
              onClose={() => dispatch(setError(null))}
            />
          )}
          {savedInfo && (
            <Alert
              type="success"
              showIcon
              closable
              message={`Онтология сохранена: ${savedInfo.name} (${savedInfo.id})`}
              onClose={() => setSavedInfo(null)}
            />
          )}
          <div>
            <Typography.Text strong>Модель онтологии</Typography.Text>
            <Select
              style={{ width: "100%", marginTop: 4 }}
              placeholder="Выберите модель онтологии"
              options={models.map((model) => ({
                value: model.name,
                label: `${model.name}${model.label ? ` — ${model.label}` : ""}`,
              }))}
              value={modelName}
              onChange={(value: string) => void handleModelChange(value)}
            />
          </div>
          {modelName && (
            <>
              <div>
                <Typography.Text strong>
                  Онтологии для объединения (в порядке свёртки)
                </Typography.Text>
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: "100%", marginTop: 4 }}
                  placeholder="Выберите две или более онтологии"
                  options={ontologyOptions}
                  value={selectedIds}
                  onChange={(values: string[]) => {
                    setSelectedIds(values);
                    setSelectionStats(null);
                    setStatsLoading(values.length > 0);
                    dispatch(reset());
                    setSavedInfo(null);
                  }}
                />
                {selectedIds.length > 0 && (
                  <List
                    size="small"
                    bordered
                    style={{ marginTop: 8 }}
                    dataSource={selectedIds}
                    renderItem={(id, index) => {
                      const item = ontologyById.get(id);
                      return (
                        <List.Item
                          actions={[
                            <Button
                              key="up"
                              size="small"
                              type="text"
                              icon={<ArrowUpOutlined />}
                              disabled={index === 0}
                              onClick={() => moveSelected(index, -1)}
                            />,
                            <Button
                              key="down"
                              size="small"
                              type="text"
                              icon={<ArrowDownOutlined />}
                              disabled={index === selectedIds.length - 1}
                              onClick={() => moveSelected(index, 1)}
                            />,
                          ]}
                        >
                          {index + 1}. {item?.name ?? id}
                        </List.Item>
                      );
                    }}
                  />
                )}
              </div>
              {selectedIds.length > 0 && (
                <SelectionStatsPanel
                  stats={selectionStats}
                  loading={statsLoading}
                />
              )}
              <PropertySelection
                vertexTypes={effective?.vertex_types ?? []}
                propertiesByType={propertiesByType}
                value={propertySelection}
                onChange={setPropertySelection}
              />
              <div>
                <Typography.Text strong>Режим связей результата</Typography.Text>
                <Radio.Group
                  style={{ display: "block", marginTop: 6 }}
                  value={edgeMode}
                  onChange={(event) =>
                    setEdgeMode(event.target.value as "induced" | "common")
                  }
                  options={[
                    {
                      value: "induced",
                      label: "Все связи между общими вершинами",
                    },
                    {
                      value: "common",
                      label: "Только общие связи",
                    },
                  ]}
                />
              </div>
              <div>
                <Typography.Text strong>Порог схожести min_score</Typography.Text>
                <InputNumber
                  min={0}
                  max={1}
                  step={0.05}
                  style={{ width: 200, marginLeft: 12 }}
                  placeholder="0.85 по умолчанию"
                  value={minScore}
                  onChange={(value) =>
                    setMinScore(typeof value === "number" ? value : null)
                  }
                />
              </div>
              <Button
                type="primary"
                loading={loading}
                disabled={
                  !modelName ||
                  selectedIds.length < 2 ||
                  statsLoading ||
                  !selectionStats ||
                  selectionStats.exceeds
                }
                title={
                  selectionStats?.exceeds
                    ? "Превышен лимит элементов: сузьте набор типов в настройках модели"
                    : undefined
                }
                onClick={() => void handleCompute()}
              >
                Вычислить
              </Button>
            </>
          )}
        </Space>
      </Card>
      {result && <ResultPreview result={result} onSave={() => setSaveOpen(true)} />}
      {saveOpen && (
        <SaveOntologyModal
          defaultIsPublic={!getAuthToken()}
          onClose={() => setSaveOpen(false)}
          onSubmit={handleSave}
        />
      )}
    </Space>
  );
}
