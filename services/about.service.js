const About = require("../models/about.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");

cache_key = "about";

exports.createAbout = catchAsync(async (req, res) => {
  const { title, description } = req.body;
  const about = await About.create({
    title,
    description,
    image: req.file.filename,
  });
  logger.info("Create About");
  memoryCache.del(cache_key);
  res.status(201).json({ message: "About Created Successfully", data: about });
});

exports.getAbout = catchAsync(async (req, res) => {
  const about = await About.find({});
  logger.info("Get All About");
  res.status(200).json({ message: "About Us", data: about });
});

exports.updateAbout = catchAsync(async (req, res) => {
  const { id } = req.params.id;
  const { title, description } = req.body;
  const about = await About.findOneAndUpdate(
    { id },
    { title, description, image: req.filename },
    { new: true },
  );
  if (!about) {
    return next(new ApiError(`No About For This ID ${id}`, 404));
  }
  logger.info("Update About");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: about });
});

exports.updateImage = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  console.log(id);
  
  const about = await About.findOneAndUpdate(
    { _id: id },
    {
      image: req.file.filename,
    },
    { new: true },
  );
  if (!about) {
    return next(new ApiError(` No About For This ID ${id}`, 404));
  }
  logger.info("Update Image");
  res.status(200).json({ message: "Updated Successfully", data: about });
});
