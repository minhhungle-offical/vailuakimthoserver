import slugify from "slugify";

export const generateUniqueSlug = async (Model, name, excludeId = null) => {
  let baseSlug = slugify(name, { lower: true, strict: true });
  let slug = baseSlug;
  let count = 1;

  const query = (slug) => {
    const q = { slug };
    if (excludeId) {
      q._id = { $ne: excludeId };
    }
    return q;
  };

  while (await Model.findOne(query(slug))) {
    slug = `${baseSlug}-${count++}`;
  }

  return slug;
};
