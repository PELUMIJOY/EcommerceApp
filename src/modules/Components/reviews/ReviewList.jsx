import React, { useState, useEffect } from "react";
import { Button, Select, Pagination, Empty, Modal, Spin } from "antd";
import {
  LikeOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { Rate } from "antd";
import { useSelector } from "react-redux";
import ReviewEditModal from "./ReviewEditModal";
import { deleteReview, getProductReviews, markReviewHelpful } from "../../../api";

const { Option } = Select;
const { confirm } = Modal;

export default function ReviewList({ productId, onReviewChange }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("recent");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const [editingReview, setEditingReview] = useState(null);
  const user = useSelector((state) => state.auth.user);

  const pageSize = 5;

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId, sortBy, currentPage]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      console.log("Fetching reviews for product:", productId);
      const data = await getProductReviews(productId, {
        sort: sortBy,
        page: currentPage,
        limit: pageSize,
      });
      
      console.log("Reviews data received:", data);
      
      setReviews(data.reviews || []);
      setTotalReviews(data.totalReviews || 0);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
      setTotalReviews(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleMarkHelpful = async (reviewId) => {
    if (!user) {
      Modal.warning({
        title: "Login Required",
        content: "Please login to mark reviews as helpful",
      });
      return;
    }

    try {
      await markReviewHelpful(reviewId);
      fetchReviews();
    } catch (error) {
      console.error("Error marking review as helpful:", error);
    }
  };

  const handleDelete = (reviewId) => {
    confirm({
      title: "Are you sure you want to delete this review?",
      icon: <ExclamationCircleOutlined />,
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      async onOk() {
        try {
          await deleteReview(reviewId);
          fetchReviews();
          if (onReviewChange) onReviewChange();
        } catch (error) {
          console.error("Error deleting review:", error);
        }
      },
    });
  };

  const handleEditSuccess = () => {
    setEditingReview(null);
    fetchReviews();
    if (onReviewChange) onReviewChange();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg flex justify-center items-center" style={{ minHeight: "200px" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!loading && totalReviews === 0) {
    return (
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-xl font-semibold mb-4">Customer Reviews</h3>
        <Empty
          description="No reviews yet. Be the first to review this product!"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold">Reviews ({totalReviews})</h3>
        <Select
          value={sortBy}
          onChange={handleSortChange}
          style={{ width: 200 }}
        >
          <Option value="recent">Most Recent</Option>
          <Option value="helpful">Most Helpful</Option>
          <Option value="highest">Highest Rating</Option>
          <Option value="lowest">Lowest Rating</Option>
        </Select>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review._id} className="border-b pb-4 last:border-b-0">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold">{review.userName}</span>
                  {review.verified && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Verified Purchase
                    </span>
                  )}
                </div>
                <Rate disabled value={review.rating} className="text-sm mt-1" />
              </div>
              <span className="text-sm text-gray-500">
                {formatDate(review.createdAt)}
              </span>
            </div>

            <h4 className="font-semibold mb-1">{review.title}</h4>
            <p className="text-gray-700 mb-3">{review.comment}</p>

            <div className="flex items-center space-x-4">
              <Button
                type="text"
                icon={<LikeOutlined />}
                size="small"
                onClick={() => handleMarkHelpful(review._id)}
                disabled={
                  !user || review.helpfulBy?.includes(user?.id || user?._id)
                }
              >
                Helpful ({review.helpfulCount})
              </Button>

              {user && (user.id === review.user || user._id === review.user) && (
                <>
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    size="small"
                    onClick={() => setEditingReview(review)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    onClick={() => handleDelete(review._id)}
                  >
                    Delete
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalReviews > pageSize && (
        <div className="mt-6 flex justify-center">
          <Pagination
            current={currentPage}
            total={totalReviews}
            pageSize={pageSize}
            onChange={handlePageChange}
            showSizeChanger={false}
          />
        </div>
      )}

      {editingReview && (
        <ReviewEditModal
          visible={!!editingReview}
          review={editingReview}
          onClose={() => setEditingReview(null)}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
}