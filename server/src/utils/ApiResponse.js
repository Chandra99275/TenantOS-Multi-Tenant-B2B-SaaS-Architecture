
class ApiResponse {
  constructor(
    statusCode = 200,
    data = null,
    message = "Success",
    meta = null
  ) {
    this.success = true;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;

    if (meta !== null) {
      this.meta = meta;
    }
  }

  static success(data = null, message = "Success", statusCode = 200) {
    return new ApiResponse(statusCode, data, message);
  }

  static created(data = null, message = "Resource created successfully") {
    return new ApiResponse(201, data, message);
  }

  static noContent() {
    return new ApiResponse(204, null, "No content");
  }

  static paginated({
    data = [],
    page = 1,
    limit = 10,
    total = 0,
    message = "Records fetched successfully",
  }) {
    const totalPages = Math.ceil(total / limit);

    return new ApiResponse(200, data, message, {
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  }
}

export default ApiResponse;
