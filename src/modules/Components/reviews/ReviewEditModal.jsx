import React, { useState, useEffect } from "react";
import { Modal, Input, Rate, Button, Form } from "antd";
import { updateReview } from "../../../api";
// import { updateReview } from "../../api";

const { TextArea } = Input;

export default function ReviewEditModal({ visible, review, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (review) {
      form.setFieldsValue({
        rating: review.rating,
        title: review.title,
        comment: review.comment,
      });
    }
  }, [review, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await updateReview(review._id, values);
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error updating review:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Edit Review"
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className="mt-4"
      >
        <Form.Item
          label="Rating"
          name="rating"
          rules={[{ required: true, message: "Please select a rating" }]}
        >
          <Rate className="text-2xl" />
        </Form.Item>

        <Form.Item
          label="Review Title"
          name="title"
          rules={[
            { required: true, message: "Please enter a title" },
            { min: 5, message: "Title must be at least 5 characters" },
            { max: 100, message: "Title must not exceed 100 characters" },
          ]}
        >
          <Input placeholder="Summarize your experience" />
        </Form.Item>

        <Form.Item
          label="Review"
          name="comment"
          rules={[
            { required: true, message: "Please enter your review" },
            { min: 10, message: "Review must be at least 10 characters" },
            { max: 1000, message: "Review must not exceed 1000 characters" },
          ]}
        >
          <TextArea
            rows={6}
            placeholder="Share your thoughts about this product..."
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <div className="flex justify-end space-x-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Update Review
          </Button>
        </div>
      </Form>
    </Modal>
  );
}