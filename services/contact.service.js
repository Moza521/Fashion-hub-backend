const Contact = require("../models/contact.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const memoryCache = require("../utils/memory-cache");
const logger = require("../utils/logger");

cache_key = "contact";

exports.createContact = catchAsync(async (req, res) => {
  const { title, description } = req.body;
  const contact = await Contact.create({
    title,
    description,
    image: req.file.filename,
  });
  logger.info("Create Contact");
  memoryCache.del(cache_key);
  res.status(201).json({ message: "Contact Created Successfully", data: contact });
});

exports.getContact = catchAsync(async (req, res) => {
  const contact = await Contact.find({});
  const cashedContact = memoryCache.get(cache_key);
  if (cashedContact) {
    logger.warn("Get All Cached Contact");
    return res.status(200).json({
      message: "Cached Contact List",
      data: cashedContact,
    });
  }
  logger.info("Get All Contact");
  memoryCache.set(cache_key, reviews);
  res.status(200).json({ message: "Contact Us", data: contact });
});

exports.updateContact = catchAsync(async (req, res) => {
  const { slug } = req.params.slug;
  const { title, description } = req.body;
  const contact = await Contact.findOneAndUpdate(
    { slug },
    { title, description, image: req.filename },
    { new: true }
  );
  if (!contact) {
    return next(new ApiError(`No Contact For This Slug ${slug}`, 404));
  }
  logger.info("Update Contact");
  memoryCache.del(cache_key);
  res.status(200).json({ message: "Updated Successfully", data: contact });
});
