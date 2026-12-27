import { useState } from "react";
import { Alert, Checkbox, Form, Input, Modal } from "antd";
import { getErrorMessage } from "../api/client";

export interface SaveOntologyFormValues {
  name: string;
  label?: string;
  description?: string;
  is_public: boolean;
}

interface Props {
  defaultIsPublic: boolean;
  onClose: () => void;
  onSubmit: (values: SaveOntologyFormValues) => Promise<void>;
}

export default function SaveOntologyModal({
  defaultIsPublic,
  onClose,
  onSubmit,
}: Props) {
  const [form] = Form.useForm<SaveOntologyFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFinish = async (values: SaveOntologyFormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: values.name.trim(),
        label: values.label?.trim() || undefined,
        description: values.description?.trim() || undefined,
        is_public: Boolean(values.is_public),
      });
      form.resetFields();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open
      title="Сохранить как онтологию"
      okText="Сохранить"
      cancelText="Отмена"
      confirmLoading={submitting}
      onOk={() => form.submit()}
      onCancel={onClose}
      destroyOnHidden
    >
      {error && (
        <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={{ is_public: defaultIsPublic }}
        onFinish={handleFinish}
      >
        <Form.Item
          name="name"
          label="Название"
          rules={[{ required: true, message: "Укажите название онтологии" }]}
        >
          <Input placeholder="Название новой онтологии" />
        </Form.Item>
        <Form.Item name="label" label="Отображаемое название">
          <Input placeholder="Необязательно" />
        </Form.Item>
        <Form.Item name="description" label="Описание">
          <Input.TextArea rows={3} placeholder="Необязательно" />
        </Form.Item>
        <Form.Item name="is_public" valuePropName="checked">
          <Checkbox>Публичная онтология (доступна всем)</Checkbox>
        </Form.Item>
      </Form>
    </Modal>
  );
}
