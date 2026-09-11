import { api } from './api';

/**
 * Map backend product → UI-friendly product
 */
const parseArray = (value) => {
  if (!value) return [];

  const cleanItem = (item) => {
    if (typeof item === "string") {
      let s = item.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
      if (
        (s.startsWith('"') && s.endsWith('"')) ||
        (s.startsWith("'") && s.endsWith("'"))
      ) {
        s = s.slice(1, -1).trim();
      }
      return s;
    }
    return item;
  };

  // Already an array
  if (Array.isArray(value)) {
    return value
      .map(cleanItem)
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    // Handle valid JSON arrays
    try {
      const parsed = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .map(cleanItem)
          .filter(Boolean);
      }

      if (typeof parsed === "string") {
        // Try second JSON parse in case of double-JSON encoded string
        try {
          const secondParsed = JSON.parse(parsed);
          if (Array.isArray(secondParsed)) {
            return secondParsed
              .map(cleanItem)
              .filter(Boolean);
          }
        } catch {
          // Fall back to newline split below
        }

        return parsed
          .split("\n")
          .map(cleanItem)
          .filter(Boolean);
      }

      return [cleanItem(parsed)];
    } catch {
      // Continue below for legacy database format
    }

    // Handle legacy format:
    // [Item 1,Item 2,Item 3]
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      const inner = trimmed.slice(1, -1).trim();

      if (!inner) return [];

      return inner
        .split(/,(?=[A-Z])/)
        .map(cleanItem)
        .filter(Boolean);
    }

    // Handle newline-separated values
    return trimmed
      .split("\n")
      .map(cleanItem)
      .filter(Boolean);
  }

  return [cleanItem(value)];
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const SERVER_BASE = API_BASE.replace(/\/api\/?$/, "");

const transformProduct = (p) => ({
  id: p.id,

  // Basic
  name: p.name,
  category: p.category,
  subCategory: p.sub_category,
  price: p.price,
  stock: p.stock,

  // Media - fix image URL: only prepend backend base for relative paths
  image: (() => {
    const url = p.image_url || p.image;
    if (!url) return '/placeholder.png';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return `${SERVER_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
  })(),

  image_url: (() => {
    const url = p.image_url || p.image;
    if (!url) return '/placeholder.png';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return `${SERVER_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
  })(),

  // Content sections
  overview: p.description || p.overview,
  description: p.description || p.overview,
  whatIs: p.description || p.whatIs,
  howItWorks: p.howItWorks || p.application_details,
  whyChoose: p.whyChoose || p.product_advantages,
  applicationStage:
    p.application_timing ||
    p.applicationStage ||
    p.application_stage ||
    p.applicationTiming,
  cropStage:
    p.crop_stage ||
    p.cropStage ||
    p.crop_stages ||
    null,

  // Structured data
  keyHighlights: parseArray(p.key_highlights || p.techInfo),
  cropBenefits: parseArray(p.crop_benefits || p.benefits),
  productAdvantages: parseArray(p.product_advantages),
  recommendedCrops: parseArray(p.recommended_crops || p.crops),
  recommendedDosage: p.recommended_dosage || p.dosage,
  applicationDetails: p.application_details,

  // Backward compatibility
  benefits: p.crop_benefits || p.benefits || [],
  dosage: p.recommended_dosage
    ? [p.recommended_dosage]
    : p.dosage || [],
  crops: p.recommended_crops || p.crops || [],
  techInfo: p.key_highlights || p.techInfo || [],
});

const productService = {
  // Get all products from the FastAPI/PostgreSQL backend
  async getProducts() {
    const data = await api.get('/products/');

    if (!Array.isArray(data)) {
      throw new Error('Invalid products response from backend');
    }

    return data.map(transformProduct);
  },

  // Get a single product by ID
  async getProductById(id) {
    const data = await api.get(`/products/${id}`);

    if (!data) {
      throw new Error('Product not found');
    }

    return transformProduct(data);
  },
};

export default productService;