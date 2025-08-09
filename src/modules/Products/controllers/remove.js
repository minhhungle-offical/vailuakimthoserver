import { Product } from "../../../models/Product.js";
import { deleteFromCloudinary } from "../../../configs/cloudinary.js";

export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 1. Find the product by id
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // 2. If the product has images, delete all of them from Cloudinary
    if (Array.isArray(product.images) && product.images.length > 0) {
      await Promise.allSettled(
        product.images.map((img) => deleteFromCloudinary(img.publicId))
      );
    }

    // 3. Delete the product from the database
    await product.deleteOne();

    // 4. Respond with success message
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
};
