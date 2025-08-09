import express from "express";
import { upload } from "../../middlewares/upload.js";
import { create } from "./controllers/create.js";
import { getAll } from "./controllers/getAll.js";
import { getBySlug } from "./controllers/getBySlug.js";
import { remove } from "./controllers/remove.js";
import { update } from "./controllers/update.js";

const productRouter = express.Router();

// Get list with filter, pagination
productRouter.get("/", getAll);

// Get product detail by slug (GET method)
productRouter.get("/:slug", getBySlug);

// Create new product with image upload
productRouter.post("/", upload.array("images", 5), create);

// Update product by id with image upload
productRouter.put("/:id", upload.array("images", 5), update);

// Delete product by id
productRouter.delete("/:id", remove);

export default productRouter;
