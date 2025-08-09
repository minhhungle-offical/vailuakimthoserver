import * as yup from "yup";
import { MATERIAL_TYPES, Product } from "../../../models/Product.js";
import { uploadToCloudinary } from "../../../configs/cloudinary.js";
import { generateUniqueSlug } from "../../../utils/generateUniqueSlug.js";

// Validation schema for creating a product
const createProductSchema = yup.object({
  name: yup.string().trim().required("Product name is required"),
  material: yup
    .string()
    .oneOf(MATERIAL_TYPES, "Invalid material type")
    .required("Material is required"),
  code: yup.string().trim().required("Product code is required"),
  price: yup
    .number()
    .typeError("Price must be a number")
    .min(0, "Price cannot be negative")
    .required("Price is required"),
  stock: yup
    .number()
    .typeError("Stock must be a number")
    .min(0, "Stock cannot be negative")
    .default(0),
  description: yup.string().trim(),
});

export const create = async (req, res, next) => {
  try {
    // 1. Validate request body with yup schema
    const data = await createProductSchema.validate(req.body, {
      abortEarly: false, // Return all validation errors, not just the first one
      stripUnknown: true, // Remove unknown keys not specified in schema
    });

    // 2. Check if product code already exists in database
    if (await Product.findOne({ code: data.code })) {
      return res.status(400).json({ message: "Product code already exists" });
    }

    // 3. If files (images) are uploaded, upload them to Cloudinary
    if (req.files?.length) {
      const uploadResults = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer))
      );

      // 4. Map upload results to images array with url and publicId
      data.images = uploadResults.map((r) => ({
        url: r.secure_url,
        publicId: r.public_id,
      }));
    }

    // 5. Generate a unique slug for the product based on its name
    data.slug = await generateUniqueSlug(Product, data.name);

    // 6. Create new product document in database
    const product = await Product.create(data);

    // 7. Return success response with created product data
    res.status(201).json({
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    // 8. Handle validation errors from yup and send detailed messages
    if (error instanceof yup.ValidationError) {
      return res.status(400).json({
        message: "Invalid data",
        errors: error.errors,
      });
    }
    // 9. Pass other errors to error handler middleware
    next(error);
  }
};
