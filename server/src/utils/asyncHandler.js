
const asyncHandler = (requestHandler) => {
  if (typeof requestHandler !== "function") {
    throw new TypeError("asyncHandler expects a function.");
  }

  return function wrappedHandler(req, res, next) {
    return Promise.resolve(
      requestHandler(req, res, next)
    ).catch(next);
  };
};

export default asyncHandler;
