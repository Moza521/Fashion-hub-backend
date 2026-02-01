const Purchase = require("../models/purchase.model");

exports.getSalesReport = async (req, res) => {
  const { startDate, endDate } = req.query;
  const matchStage = {};
  
  if (startDate || endDate) {
    matchStage.purchasedAt = {};
    if (startDate) matchStage.purchasedAt.$gte = new Date(startDate);
    if (endDate) matchStage.purchasedAt.$lte = new Date(endDate);
  }

  const summary = await Purchase.aggregate([
    { $match: matchStage },

    { $unwind: { path: "$products", preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    {
      $lookup: {
        from: "products",
        localField: "products.product",
        foreignField: "_id",
        as: "productDetails",
      },
    },
    { $unwind: "$productDetails" },

    {
      $addFields: {
        itemTotalPrice: {
          $multiply: ["$productDetails.price", "$products.quantity"],
        },
      },
    },
    {
      $facet: {
        overallStat: [
          {
            $group: {
              _id: null,
              totalSalesAmount: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$itemTotalPrice",
                    0,
                  ],
                },
              },
              totalQuantitySold: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$products.quantity",
                    0,
                  ],
                },
              },
              totalTransactions: { $addToSet: "$_id" },
              receivedOrders: {
                $addToSet: {
                  $cond: [{ $eq: ["$status", "received"] }, "$_id", null],
                },
              },
              cancelledOrders: {
                $addToSet: {
                  $cond: [
                    { $in: ["$status", ["cancelled", "refused"]] },
                    "$_id",
                    null,
                  ],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              totalSalesAmount: 1,
              totalQuantitySold: 1,
              totalPurchases: { $size: "$totalTransactions" },
              receivedOrdersCount: {
                $size: {
                  $filter: {
                    input: "$receivedOrders",
                    as: "id",
                    cond: { $ne: ["$$id", null] },
                  },
                },
              },
              cancelledOrdersCount: {
                $size: {
                  $filter: {
                    input: "$cancelledOrders",
                    as: "id",
                    cond: { $ne: ["$$id", null] },
                  },
                },
              },
            },
          },
        ],
        topProducts: [
          {
            $group: {
              _id: "$productDetails._id",
              name: { $first: "$productDetails.name" },
              actualRevenue: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$itemTotalPrice",
                    0,
                  ],
                },
              },
              actualQuantity: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$products.quantity",
                    0,
                  ],
                },
              },
              returnedQuantity: {
                $sum: {
                  $cond: [
                    { $in: ["$status", ["cancelled", "refused"]] },
                    "$products.quantity",
                    0,
                  ],
                },
              },
              imgURL: { $first: "$productDetails.imgURL" },
            },
          },
          { $sort: { actualRevenue: -1 } },
          { $limit: 10 },
        ],
        salesByUser: [
          {
            $group: {
              _id: "$user._id",
              name: { $first: "$user.name" },
              // صافي ما أنفقه العميل فعلياً
              totalSpent: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$itemTotalPrice",
                    0,
                  ],
                },
              },
              // إجمالي عدد الأوردرات (الكل)
              totalOrders: { $addToSet: "$_id" },
              // عدد الأوردرات الناجحة فقط
              successfulOrders: {
                $addToSet: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$_id",
                    null,
                  ],
                },
              },
              totalQuantity: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$products.quantity",
                    0,
                  ],
                },
              },
            },
          },
          {
            $project: {
              name: 1,
              totalSpent: 1,
              totalQuantity: 1,
              totalOrdersCount: { $size: "$totalOrders" },
              successfulOrdersCount: {
                $size: {
                  $filter: {
                    input: "$successfulOrders",
                    as: "id",
                    cond: { $ne: ["$$id", null] },
                  },
                },
              },
            },
          },
          { $sort: { totalSpent: -1 } },
          { $limit: 5 },
        ],
        monthlySales: [
          {
            $group: {
              _id: {
                year: { $year: "$purchasedAt" },
                month: { $month: "$purchasedAt" },
              },
              actualRevenue: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$itemTotalPrice",
                    0,
                  ],
                },
              },
              lostRevenue: {
                $sum: {
                  $cond: [
                    { $in: ["$status", ["cancelled", "refused"]] },
                    "$itemTotalPrice",
                    0,
                  ],
                },
              },
              totalCancelledItems: {
                $sum: {
                  $cond: [
                    { $in: ["$status", ["cancelled", "refused"]] },
                    "$products.quantity",
                    0,
                  ],
                },
              },
              totalQuantity: {
                $sum: {
                  $cond: [
                    { $not: { $in: ["$status", ["cancelled", "refused"]] } },
                    "$products.quantity",
                    0,
                  ],
                },
              },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ],
      },
    },
  ]);

  const stats = summary[0] || {};

  res.status(200).json({
    message: `Sales Report From : ${startDate || "All Time"}, to : ${endDate || "Now"}`,
    data: {
      overallStat: stats.overallStat || [
        {
          totalSalesAmount: 0,
          totalPurchases: 0,
          receivedOrdersCount: 0,
          cancelledOrdersCount: 0,
        },
      ],
      topProducts: stats.topProducts || [],
      salesByUser: stats.salesByUser || [
        {
          name: "N/A",
          totalSpent: 0,
          totalOrdersCount: 0,
          successfulOrdersCount: 0,
        },
      ],
      monthlySales: stats.monthlySales || [
        {
          totalQuantity: 0,
          totalCancelledItems: 0,
          actualRevenue: 0,
          lostRevenue: 0,
        },
      ],
    },
  });
};
