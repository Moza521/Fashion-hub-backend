module.exports = (Model) => async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 16;
  const skip = (page - 1) * limit;
  const sortBy = req.query.sortBy || "createdAt";
  const order = req.query.order === "asc" ? 1 : -1;

  const [result, total] = await Promise.all([
    Model.find()
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit),
    Model.countDocuments(),
  ]);
  res.paginatedResult = {
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    totalResult: total,
    result,
  };
  next();
};
