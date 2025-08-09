import { Schema, model } from "mongoose";

export const MATERIAL_TYPES = [
  "lua_in",
  "lua_tron",
  "gam",
  "to_tam",
  "kim_tho",
  "lanh",
  "voan",
];

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Tên sản phẩm là bắt buộc"],
      trim: true,
      index: true,
    },

    material: {
      type: String,
      required: [true, "Chất liệu là bắt buộc"],
      enum: {
        values: MATERIAL_TYPES,
        message: "Chất liệu không hợp lệ",
      },
    },
    code: {
      type: String,
      required: [true, "Mã sản phẩm là bắt buộc"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    price: {
      type: Number,
      required: [true, "Giá là bắt buộc"],
      min: [0, "Giá không thể âm"],
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Số lượng không thể âm"],
    },
    description: {
      type: String,
      trim: true,
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    slug: {
      type: String,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Product = model("Product", productSchema);
