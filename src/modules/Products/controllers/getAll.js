import { Product } from "../../../models/Product.js";

export const getAll = async (req, res, next) => {
  try {
    // 1. Extract filter, sort, and pagination parameters from query string
    const {
      page = 1,
      limit = 10,
      name,
      priceMin,
      priceMax,
      sort = "createdAt", // default sort field
      order = "desc", // asc or desc
    } = req.query;

    // 2. Build filter object based on provided query parameters
    const filter = {};

    if (name) {
      // Case-insensitive partial match on product name
      filter.name = { $regex: name, $options: "i" };
    }

    if (priceMin || priceMax) {
      filter.price = {};
      if (priceMin) filter.price.$gte = Number(priceMin);
      if (priceMax) filter.price.$lte = Number(priceMax);
    }

    // 3. Calculate pagination values (skip and limit)
    const pageNumber = Math.max(1, parseInt(page));
    const pageSize = Math.min(100, parseInt(limit)); // limit max 100 per page
    const skip = (pageNumber - 1) * pageSize;

    // 4. Construct sort object
    const sortOrder = order.toLowerCase() === "asc" ? 1 : -1;
    const sortObj = { [sort]: sortOrder };

    // 5. Execute database queries concurrently: count and find
    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).sort(sortObj).skip(skip).limit(pageSize),
    ]);

    // 6. Return response with products data and pagination info
    res.json({
      data: products,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
};
