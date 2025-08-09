import * as yup from "yup";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../../../configs/cloudinary.js";
import { MATERIAL_TYPES, Product } from "../../../models/Product.js";
import { generateUniqueSlug } from "../../../utils/generateUniqueSlug.js";

// Validation schema for updating product
const updateProductSchema = yup.object({
  name: yup.string().trim(),
  material: yup.string().oneOf(MATERIAL_TYPES, "Invalid material type"),
  code: yup.string().trim(),
  price: yup
    .number()
    .typeError("Price must be a number")
    .min(0, "Price cannot be negative"),
  stock: yup
    .number()
    .typeError("Stock must be a number")
    .min(0, "Stock cannot be negative"),
  description: yup.string().trim(),
  deleteImages: yup.array().of(yup.string()), // Array of publicIds for images to delete
});

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 1. Validate incoming data from client
    const data = await updateProductSchema.validate(req.body, {
      abortEarly: false, // return all validation errors
      stripUnknown: true, // remove unknown fields
    });

    // 2. Fetch existing product by ID
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // 3. Check for duplicate product code if it has been changed
    if (data.code && data.code !== product.code) {
      const duplicate = await Product.findOne({
        code: data.code,
        _id: { $ne: product._id },
      });
      if (duplicate)
        return res.status(400).json({ message: "Product code already exists" });
    }

    // 4. Start with the current images array from the product
    let images = Array.isArray(product.images) ? [...product.images] : [];

    // 5. Delete images as requested by client (if deleteImages is provided)
    if (data.deleteImages?.length) {
      // Use a Set for efficient lookup of publicIds to delete
      const toDeleteSet = new Set(data.deleteImages);

      // Filter images to get those that need to be deleted
      const toDelete = images.filter((img) => toDeleteSet.has(img.publicId));

      // Filter images to keep only those NOT deleted
      images = images.filter((img) => !toDeleteSet.has(img.publicId));

      // Delete images from Cloudinary (run all deletions concurrently)
      await Promise.allSettled(
        toDelete.map((img) => deleteFromCloudinary(img.publicId))
      );
    }

    // 6. Upload new images if any files were uploaded
    if (req.files?.length) {
      const uploadResults = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer))
      );
      const newImages = uploadResults.map((r) => ({
        url: r.secure_url,
        publicId: r.public_id,
      }));
      images.push(...newImages);
    }

    // 7. Check if total number of images exceeds the limit (5)
    if (images.length > 5) {
      return res.status(400).json({ message: "Maximum 5 images allowed" });
    }

    // 8. Generate a unique slug if the product name has changed
    if (data.name && data.name !== product.name) {
      data.slug = await generateUniqueSlug(Product, data.name, product._id);
    }

    // 9. Prepare update object excluding deleteImages
    const { deleteImages, ...rest } = data;
    const updateObj = { ...rest, images };

    // 10. Assign new data and save the updated product
    Object.assign(product, updateObj);
    await product.save();

    // 11. Send success response
    res.json({ message: "Product updated successfully", data: product });
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return res
        .status(400)
        .json({ message: "Invalid data", errors: error.errors });
    }
    next(error);
  }
};
