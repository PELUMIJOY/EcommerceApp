import React from "react";
import { Rate, Progress } from "antd";

export default function ReviewStats({ stats }) {
  if (!stats || stats.totalReviews === 0) {
    return (
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-xl font-semibold mb-4">Customer Reviews</h3>
        <p className="text-gray-500">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  const { averageRating, totalReviews, distribution } = stats;

  const getPercentage = (count) => {
    return totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
  };

  return (
    <div className="bg-white p-6 rounded-lg">
      <h3 className="text-xl font-semibold mb-4">Customer Reviews</h3>

      <div className="flex items-center space-x-4 mb-6">
        <div className="text-center">
          <div className="text-4xl font-bold">{averageRating}</div>
          <Rate disabled allowHalf value={averageRating} className="text-sm" />
          <div className="text-gray-500 text-sm mt-1">
            {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map((star) => (
          <div key={star} className="flex items-center space-x-3">
            <span className="text-sm w-12">{star} star</span>
            <Progress
              percent={getPercentage(distribution[star])}
              strokeColor="#fadb14"
              showInfo={false}
              className="flex-1"
            />
            <span className="text-sm text-gray-500 w-12">
              {distribution[star]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}