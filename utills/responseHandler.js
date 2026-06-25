export const successResponse = (
  res,
  message = "Success",
  statusCode = 200,
  data,
) => {
  const response = {
    success: true,
    statusCode,
    message,
  };

  if (data !== undefined) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

export const errorResponse = (
  res,
  message = "Something went wrong",
  statusCode = 500,
  errors = null
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

export const buildUserResponse = (
  user,
  token
) => ({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
  },
});