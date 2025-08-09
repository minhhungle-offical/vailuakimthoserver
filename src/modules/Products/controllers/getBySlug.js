import { Product } from "../../../models/Product.js";

export const getBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    // 1. Find product by slug
    const product = await Product.findOne({ slug });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2. Return found product
    res.json({ data: product });
  } catch (error) {
    next(error);
  }
};
