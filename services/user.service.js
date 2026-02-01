const User = require("../models/user.model");
const catchAsync = require("../utils/catch-async");
const ApiError = require("../utils/apiError");
const logger = require("../utils/logger");

exports.createUser = (role) => {
  return catchAsync(async (req, res) => {
    const { name, email, password, mobile } = req.body;
    const user = await User.create({ name, email, password, role, mobile });
    logger.info("Create User");
    res.status(201).json({ message: "User Created", data: user });
  });
};

exports.updateUser = (role) => {
  return catchAsync(async (req, res) => {
    const { name, email, mobile } = req.body;
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(
      { _id: id },
      { name, email, role, mobile },
      { new: true },
    );
    logger.info("Update User");
    res.status(201).json({ message: "User Updated", data: user });
  });
};

exports.changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return next(new ApiError("Please provide current and new password", 400));
  }

  const user = await User.findById(req.user.id).select("+password");

  if (!(await user.correctPassword(currentPassword))) {
    return next(new ApiError("Your current password is wrong", 401));
  }

  user.password = newPassword;
  
  if (newPassword !== confirmPassword) {
    return next(new ApiError("Passwords do not match", 400));
  }

  await user.save();

  res.status(200).json({
    status: "success",
    message: "Password updated successfully",
  });
});

exports.getUsers = catchAsync(async (req, res) => {
  const users = await User.find({ isDeleted: false }).select("-password");
  if (!users) {
    return next(new ApiError(`No users Found`, 404));
  }
  logger.info("Get All User");

  res.status(200).json({ message: "List Of All Users", data: users });
});

exports.getUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById({ _id: id }).select("-password");
  if (!user) {
    return next(new ApiError(`No user Found`, 404));
  }
  logger.info("Get All User");

  res.status(200).json({ message: "Get One User", data: user });
});

exports.createAddress = catchAsync(async (req, res) => {
  const { address } = req.body;
  const { id } = req.params;
  const user = await User.findById({ _id: id });

  if (user.addresses.length === 0) {
    address.isDefault = true;
  } else {
    address.isDefault = false;
  }

  user.addresses.push(address);
  await user.save();
  logger.info("Create Address");
  res.status(201).json({ message: "Address Added", data: user });
});

exports.deleteAddress = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const { addressId } = req.params;

  const user = await User.findByIdAndUpdate(
    { _id: userId },
    {
      $pull: { addresses: { _id: addressId } },
    },
    { new: true },
  );

  if (!user) {
    return next(new ApiError(`User not found`, 404));
  }

  logger.info("Address deleted successfully");

  res.status(200).json({
    message: "Address deleted successfully",
    data: user.addresses,
  });
});

exports.updateAddress = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const { addressId, city, street, isDefault } = req.body;

  if (isDefault === true) {
    await User.updateOne(
      { _id: userId },
      { $set: { "addresses.$[].isDefault": false } },
    );
  }

  const user = await User.findOneAndUpdate(
    { _id: userId, "addresses._id": addressId },
    {
      $set: {
        "addresses.$.city": city,
        "addresses.$.street": street,
        "addresses.$.isDefault": isDefault,
      },
    },
    { new: true, runValidators: true },
  );

  if (!user) {
    return next(new ApiError(`User or Address not found`, 404));
  }

  logger.info("Address updated successfully");

  res.status(200).json({
    message: "Address updated successfully",
    data: user.addresses,
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const user = await User.findOneAndUpdate(
    { _id: userId },
    { isDeleted: true },
    { new: true },
  );
  if (!user) {
    return next(new ApiError(`No User For This Id ${userId}`, 404));
  }
  logger.info("Delete User");
  res.status(200).json({ message: "Deleted Successfully" });
});
