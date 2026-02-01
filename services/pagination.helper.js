exports.getPaginatedData = async (Model, query, req, populateOptions = null) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  let mongooseQuery = Model.find(query).skip(skip).limit(limit);

  if (populateOptions) {
    mongooseQuery = mongooseQuery.populate(populateOptions);
  }

  const data = await mongooseQuery;
  const totalDocuments = await Model.countDocuments(query);
  const totalPages = Math.ceil(totalDocuments / limit);

  return {
    data,
    meta: {
      totalDocuments,
      totalPages,
      currentPage: page,
      limit
    },
  };
};