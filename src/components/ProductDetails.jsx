/* eslint-disable no-unused-vars */
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Check,
  PhoneCall,
  Sprout,
  Droplet,
  FileText,
  Layers,
  HelpCircle,
  Loader2,
  Leaf,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Smile,
  CreditCard,
  UserPlus,
  Wallet
} from "lucide-react";

import productService from "../api/productService";
import { useTranslation } from "../i18n/useTranslation";
import { resolveMediaUrl } from "../lib/mediaUrl";

/**
 * SectionHeading Component
 * Renders Poppins bold heading with a vertical gradient accent bar (gold-to-maroon)
 */
function SectionHeading({ children }) {
  return (
    <h2 className="text-xl md:text-2xl font-bold font-['Poppins'] text-[#2E1B12] mb-5 flex items-center">
      <span className="inline-block w-1.5 h-6 rounded-full bg-gradient-to-b from-[#B08D57] to-[#6B3B2E] mr-3 flex-shrink-0" />
      <span>{children}</span>
    </h2>
  );
}

/**
 * Derives whether a specific crop-cycle stage should be active/checked based on
 * the real applicationStage string from backend product data.
 * Uses regex word boundaries (\b) to avoid partial substring false positives.
 *
 * @param {string|Array} stageInput - The applicationStage value
 * @param {string} targetStage - Target stage ("Vegetative", "Flowering", "Fruiting", or "Yield")
 * @returns {boolean} Whether the stage is active
 */
export function isStageActiveForProduct(stageInput, targetStage) {
  if (!stageInput || String(stageInput).trim() === "") return false;

  const stageStr = Array.isArray(stageInput)
    ? stageInput.join(" ").toLowerCase()
    : String(stageInput).toLowerCase();

  const target = targetStage.toLowerCase();

  // Word boundary regex matching for "all stages" / "all" / "throughout" / "entire"
  if (/\b(all stages?|all|throughout|entire)\b/i.test(stageStr)) {
    return true;
  }

  if (target === "vegetative") {
    return /\b(vegetative|growth|early|nursery|seedling|sowing|transplanting|planting|seed treatment)\b/i.test(stageStr);
  }

  if (target === "flowering") {
    return /\b(flower|flowering|bloom|bud)\b/i.test(stageStr);
  }

  if (target === "fruiting") {
    return /\b(fruit|fruiting|grain|pod|development)\b/i.test(stageStr);
  }

  if (target === "yield") {
    return /\b(yield|harvest|ripening|maturity|late)\b/i.test(stageStr);
  }

  return new RegExp(`\\b${target}\\b`, "i").test(stageStr);
}

/**
 * Determines stage active status.
 * Uses cropStage FIRST if present/non-empty; falls back to applicationStage keyword matching if cropStage is empty.
 *
 * @param {string|Array} cropStageInput - Explicit cropStage from admin
 * @param {string|Array} applicationStageInput - Existing applicationStage text fallback
 * @param {string} targetStage - Target stage name ("Vegetative", "Flowering", "Fruiting", or "Yield")
 * @returns {boolean} Whether the stage is active
 */
export function getIsTimelineStageActive(cropStageInput, applicationStageInput, targetStage) {
  if (cropStageInput) {
    let rawStr = "";
    if (Array.isArray(cropStageInput)) {
      rawStr = cropStageInput.join(" ");
    } else if (typeof cropStageInput === "string") {
      const trimmed = cropStageInput.trim();
      if (trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            rawStr = parsed.join(" ");
          } else {
            rawStr = trimmed;
          }
        } catch (e) {
          rawStr = trimmed;
        }
      } else {
        rawStr = trimmed;
      }
    } else {
      rawStr = String(cropStageInput);
    }

    const cropStageStr = rawStr.toLowerCase().trim();

    if (cropStageStr !== "") {
      if (/\b(all stages?|all|throughout|entire)\b/i.test(cropStageStr)) {
        return true;
      }

      const target = targetStage.toLowerCase();
      if (target === "vegetative") {
        return /\bvegetative\b/i.test(cropStageStr);
      }
      if (target === "flowering") {
        return /\bflowering\b/i.test(cropStageStr);
      }
      if (target === "fruiting") {
        return /\bfruiting\b/i.test(cropStageStr);
      }
      if (target === "yield") {
        return /\b(yield|maturity)\b/i.test(cropStageStr);
      }

      return new RegExp(`\\b${target}\\b`, "i").test(cropStageStr);
    }
  }

  return isStageActiveForProduct(applicationStageInput, targetStage);
}

export default function ProductDetails() {
  const { id } = useParams();
  const { t } = useTranslation();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Fetch product data & related products
  useEffect(() => {
    const fetchProductAndRelated = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch main product details
        const data = await productService.getProductById(id);
        setProduct(data);

        // 2. Fetch related products for "You May Also Need" section (matching category first, top 3)
        const allProducts = await productService.getProducts();
        if (Array.isArray(allProducts)) {
          const sameCategory = allProducts.filter(
            (p) => String(p.id) !== String(id) && p.category === data.category
          );
          const otherCategories = allProducts.filter(
            (p) => String(p.id) !== String(id) && p.category !== data.category
          );
          const combined = [...sameCategory, ...otherCategories];
          setRelatedProducts(combined.slice(0, 3));
        }
      } catch (err) {
        console.error("Error loading product details:", err);
        setError(
          err.message ||
            t("product_details_failed_to_load", "Failed to load product details")
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndRelated();
  }, [id, t]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6EFE3]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#6B3B2E] animate-spin mx-auto mb-4" />
          <p className="text-[#2E1B12] font-semibold text-lg font-['Poppins']">
            {t("product_details_loading_product", "Loading product...")}
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6EFE3] px-4">
        <h2 className="text-2xl md:text-3xl font-bold font-['Poppins'] text-[#2E1B12] mb-4">
          {t("product_details_not_found", "Product Not Found")}
        </h2>
        <p className="text-[#8A5142] mb-6 text-sm">{error || "The requested product does not exist."}</p>
        <Link
          to="/product"
          className="px-6 py-3 bg-[#6B3B2E] text-white rounded-[10px] font-semibold text-sm hover:bg-[#8A5142] transition-colors border border-[#E4D6C0]"
        >
          {t("product_details_back_to_products", "Back to Products")}
        </Link>

      </div>
    );
  }

  // Real image URL from image_url column
  const productImageSrc = resolveMediaUrl(product.image_url || product.image);

  // Read product description directly from database column
  const productDescription =
    product.description || product.overview || "No description available for this product.";

  // Real cropStage & applicationStage data
  const realCropStage = product.cropStage || null;
  const realApplicationStage = product.applicationStage || "";
  const displayApplicationStage =
    realApplicationStage && realApplicationStage.trim() !== ""
      ? realApplicationStage
      : t("stage_not_specified_title", "Not specified");

  // Real dosage and application details from recommended_dosage & application_details columns
  const realDosage = product.recommendedDosage || (Array.isArray(product.dosage) && product.dosage.length > 0 ? (typeof product.dosage[0] === 'string' ? product.dosage[0] : product.dosage[0].dosage) : null);
  const realApplicationDetails = product.applicationDetails || null;

  // Parse application_details for "Frequency:" keyword split into two cards
  let appMethodText = null;
  let frequencyText = null;

  if (realApplicationDetails && /frequency:/i.test(realApplicationDetails)) {
    const matchIndex = realApplicationDetails.search(/frequency:/i);
    appMethodText = realApplicationDetails.slice(0, matchIndex).trim();
    frequencyText = realApplicationDetails
      .slice(matchIndex)
      .replace(/^frequency:\s*/i, "")
      .trim();
  }

  const dosageCards = [];

  if (realDosage) {
    dosageCards.push({
      key: "dosage",
      title: t("product_modal_recommended_dosage", "Recommended Dosage"),
      icon: Droplet,
      text: realDosage,
    });
  }

  if (appMethodText && frequencyText) {
    if (appMethodText) {
      dosageCards.push({
        key: "method",
        title: t("product_info_application_method", "Application Method"),
        icon: FileText,
        text: appMethodText,
      });
    }
    if (frequencyText) {
      dosageCards.push({
        key: "frequency",
        title: t("product_details_frequency", "Frequency"),
        icon: FileText,
        text: frequencyText,
      });
    }
  } else if (realApplicationDetails) {
    dosageCards.push({
      key: "details",
      title: t("product_modal_application_details", "Application Details"),
      icon: FileText,
      text: realApplicationDetails,
    });
  }

  // Safely extract target crops list from recommended_crops column
  const getCropsList = () => {
    const rawCrops = product.recommendedCrops || product.crops;
    if (!rawCrops) return [];
    if (Array.isArray(rawCrops)) {
      return rawCrops.map((c) => {
        if (typeof c === "object" && c !== null) {
          return c.name || c.crop || c.label || JSON.stringify(c);
        }
        return String(c);
      });
    }
    if (typeof rawCrops === "string") {
      return rawCrops.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
  };

  const cropsList = getCropsList();

  // Define 4 crop-cycle stages with fixed static subtext under each stage name
  const timelineStages = [
    {
      name: "Vegetative",
      label: t("stage_vegetative", "Vegetative Stage"),
      subtext: t("stage_subtext_vegetative", "Growth & root vigor")
    },
    {
      name: "Flowering",
      label: t("stage_flowering", "Flowering Stage"),
      subtext: t("stage_subtext_flowering", "Bud & bloom support")
    },
    {
      name: "Fruiting",
      label: t("stage_fruiting", "Fruiting Stage"),
      subtext: t("stage_subtext_fruiting", "Set & development")
    },
    {
      name: "Yield",
      label: t("stage_yield", "Yield & Harvest"),
      subtext: t("stage_subtext_yield", "Quality & output")
    }
  ];

  const hasAnyActiveStage = timelineStages.some((stg) =>
    getIsTimelineStageActive(realCropStage, realApplicationStage, stg.name)
  );

// Safely normalize and clean key_highlights
const rawHighlights =
  product.keyHighlights ||
  product.key_highlights ||
  product.techInfo;

const highlightsList = (() => {
  if (!rawHighlights) return [];

  const items = Array.isArray(rawHighlights)
    ? rawHighlights
    : [rawHighlights];

  const cleaned = items
    .map((item) => {
      if (typeof item === "object" && item !== null) {
        return String(
          item.desc ||
          item.value ||
          item.label ||
          item.title ||
          JSON.stringify(item)
        )
          .replace(/\*\*/g, "")
          .replace(/\r/g, "")
          .trim();
      }

      return String(item)
        .replace(/\*\*/g, "")
        .replace(/\r/g, "")
        .trim();
    })
    .filter(Boolean);

  const merged = [];

  cleaned.forEach((item) => {
    // If an item is a continuation fragment such as:
    // "fruiting"
    // "and grain development"
    // merge it with the previous highlight.
    if (
      merged.length > 0 &&
      /^[a-z]/.test(item)
    ) {
      const previous = merged[merged.length - 1];

      if (typeof previous === "string") {
        const separator = /[,;:]$/.test(previous) ? " " : ", ";
        merged[merged.length - 1] =
          previous + separator + item;
        return;
      }
    }

    merged.push(item);
  });

  return merged;
})();

  // Safely normalize benefits list from crop_benefits column
const rawBenefits = product.cropBenefits || product.benefits;

const benefitsList = (() => {
  if (!rawBenefits) return [];

  const items = Array.isArray(rawBenefits)
    ? rawBenefits
    : [rawBenefits];

  const cleaned = items
    .map((item) => {
      if (typeof item === "object" && item !== null) {
        return item;
      }

      let s = String(item)
        .replace(/\*\*/g, "")
        .replace(/\r/g, "")
        .trim();

      if (
        (s.startsWith('"') && s.endsWith('"')) ||
        (s.startsWith("'") && s.endsWith("'"))
      ) {
        s = s.slice(1, -1).trim();
      }

      return s;
    })
    .filter(Boolean);

  const merged = [];

  cleaned.forEach((item) => {
    if (typeof item !== "string") {
      merged.push(item);
      return;
    }

    // Merge fragments that were incorrectly split from the previous item.
    // Example:
    // "Enhances flowering"
    // "fruiting"
    // "and grain development"
    // becomes:
    // "Enhances flowering, fruiting, and grain development"
    if (
      merged.length > 0 &&
      /^[a-z]/.test(item)
    ) {
      const previous = merged[merged.length - 1];

      if (typeof previous === "string") {
        const separator = /[,;:]$/.test(previous) ? " " : ", ";
        merged[merged.length - 1] = previous + separator + item;
        return;
      }
    }

    merged.push(item);
  });

  return merged;
})();

  // Approved exact 5 demo FAQ items with exact icons (Smile, Layers, CreditCard, UserPlus, Wallet) and exact text
  const demoFaqs = [
    {
      icon: Smile,
      q: t("faq_q1", "Is there a free trial available?"),
      a: t(
        "faq_a1",
        "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free 30-minute onboarding call to get you up and running."
      ),
    },
    {
      icon: Layers,
      q: t("faq_q2", "Can I change my plan later?"),
      a: t(
        "faq_a2",
        "Yes, you can upgrade, downgrade, or change your plan at any time from your account settings."
      ),
    },
    {
      icon: CreditCard,
      q: t("faq_q3", "What is your cancellation policy?"),
      a: t(
        "faq_a3",
        "You can cancel anytime with no long-term commitment. Once cancelled, you'll retain access until the end of your current billing period."
      ),
    },
    {
      icon: UserPlus,
      q: t("faq_q4", "Can other info be added to an invoice?"),
      a: t(
        "faq_a4",
        "Yes, you can add your company name, GSTIN, or billing address to your invoice at any time from account settings."
      ),
    },
    {
      icon: Wallet,
      q: t("faq_q5", "How does billing work?"),
      a: t(
        "faq_a5",
        "Billing is processed monthly or annually based on your chosen plan, with automatic invoices sent directly to your email."
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6EFE3] font-sans text-[#2E1B12] relative pb-16 w-full max-w-full">
      {/* 1. DARK BROWN BREADCRUMB HERO HEADER */}
      <div className="bg-[#2E1B12] text-[#F6EFE3] pt-10 pb-12 px-4 sm:px-6 lg:px-8 border-b border-[#E4D6C0]/20">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb links */}
          <nav className="flex items-center text-xs font-medium text-[#E4D6C0] mb-5 space-x-2 flex-wrap">
            <Link to="/" className="hover:text-[#B08D57] transition-colors">
              {t("nav_home", "Home")}
            </Link>
            <span>/</span>
            <Link to="/product" className="hover:text-[#B08D57] transition-colors">
              {t("nav_product", "Product")}
            </Link>
            <span>/</span>
            <span className="text-[#B08D57] truncate max-w-xs sm:max-w-md">
              {product.name}
            </span>
          </nav>

          {/* Hero Content */}
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="inline-block px-2.5 py-1 bg-[#B08D57] text-[#2E1B12] text-[11px] font-bold font-['Poppins'] rounded-[8px] uppercase tracking-wider">
              {product.category || "Biofertilizer"}
            </span>
            <span className="inline-block px-2.5 py-1 bg-[#6B3B2E] text-white text-[11px] font-medium rounded-[8px] border border-[#E4D6C0]/30">
              ID: {product.id}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-['Poppins'] text-white tracking-tight leading-tight mb-2 break-words">
            {product.name}
          </h1>
        </div>
      </div>

      {/* 2. TWO-COLUMN MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Sticky Sidebar (Pinned with lg:sticky lg:top-8) */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8 min-w-0">
            
            {/* Product Image with Hover Zoom & Organic Certified Badge */}
            <div className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-5 text-center overflow-hidden group relative">
              {/* Organic Certified Badge */}
              <span className="absolute top-3 left-3 z-10 bg-[#B08D57] text-[#2E1B12] text-[11px] font-bold font-['Poppins'] px-2.5 py-1 rounded-[8px] shadow-xs flex items-center gap-1.5 border border-[#2E1B12]/10">
                <Leaf size={13} className="text-[#2E1B12]" />
                {t("product_organic_certified", "Organic Certified")}
              </span>

              <div className="aspect-square flex items-center justify-center overflow-hidden rounded-[10px] bg-white border border-[#E4D6C0]/50 p-4 relative">
                {productImageSrc ? (
                  <img
                    src={productImageSrc}
                    alt={product.name}
                    className="w-full h-full object-contain transform transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="text-[#8A5142] flex flex-col items-center">
                    <Sprout size={56} className="mb-2 opacity-50" />
                    <span className="text-xs">{t("product_no_image", "No Image Available")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Product Info Box */}
            <div className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-5 space-y-4">
              <h3 className="text-base font-bold font-['Poppins'] text-[#2E1B12] border-b border-[#E4D6C0] pb-3 flex items-center">
                <Layers className="w-4 h-4 mr-2 text-[#6B3B2E]" />
                {t("product_info_heading", "Product Info")}
              </h3>

              <div className="space-y-2.5 text-sm">
                <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-3">
                  <span className="block text-[11px] font-bold uppercase text-[#8A5142] tracking-wider mb-0.5 font-['Poppins']">
                    {t("product_info_category", "Category")}
                  </span>
                  <span className="font-semibold text-[#2E1B12] text-sm break-words">
                    {product.category || "Biofertilizer"}
                  </span>
                </div>

                <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-3">
                  <span className="block text-[11px] font-bold uppercase text-[#8A5142] tracking-wider mb-0.5 font-['Poppins']">
                    {t("product_modal_application_stage", "Application Stage")}
                  </span>
                  <span className="font-semibold text-[#2E1B12] text-sm break-words">
                    {displayApplicationStage}
                  </span>
                </div>

                {realDosage && (
                  <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-3">
                    <span className="block text-[11px] font-bold uppercase text-[#8A5142] tracking-wider mb-0.5 font-['Poppins']">
                      {t("product_modal_recommended_dosage", "Recommended Dosage")}
                    </span>
                    <span className="font-semibold text-[#2E1B12] text-sm break-words">
                      {realDosage}
                    </span>
                  </div>
                )}

                {realApplicationDetails && (
                  <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-3">
                    <span className="block text-[11px] font-bold uppercase text-[#8A5142] tracking-wider mb-0.5 font-['Poppins']">
                      {t("product_modal_application_details", "Application Details")}
                    </span>
                    <span className="font-semibold text-[#2E1B12] text-sm break-words">
                      {realApplicationDetails}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Dark Contact Card: "Need help choosing dosage?" */}
            <div className="bg-[#2E1B12] text-[#F6EFE3] border border-[#E4D6C0]/30 rounded-[10px] p-5 space-y-3.5 shadow-none">
              <div className="flex items-center space-x-3 text-[#B08D57]">
                <HelpCircle size={24} />
                <h4 className="text-base font-bold font-['Poppins'] text-white">
                  {t("product_contact_card_title", "Need help choosing dosage?")}
                </h4>
              </div>
              <p className="text-xs text-[#E4D6C0] leading-relaxed">
                {t(
                  "product_contact_card_desc",
                  "Connect with our expert agronomists for customized crop care schedule and precise dosage guidance."
                )}
              </p>
              <Link
                to="/contactus"
                className="inline-flex items-center justify-center w-full bg-[#B08D57] hover:bg-[#8A5142] text-white font-semibold font-['Poppins'] rounded-[10px] px-4 py-2.5 text-xs transition-colors"
              >
                <PhoneCall size={14} className="mr-2" />
                {t("product_contact_card_button", "Talk to an Expert")}
              </Link>
            </div>

          </div>

          {/* RIGHT COLUMN: Product Details */}
          <div className="lg:col-span-8 space-y-8 min-w-0">

            {/* 1. Product Description */}
            <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
              <SectionHeading>{t("product_modal_description", "Product Description")}</SectionHeading>
              <p className="text-sm sm:text-base leading-relaxed text-[#2E1B12] break-words">
                {productDescription}
              </p>
            </section>

            {/* 2. Key Highlights (Single-Column Table Style with Header Row & Dividers) */}
            {highlightsList.length > 0 && (
              <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
                <SectionHeading>{t("product_modal_key_highlights", "Key Highlights")}</SectionHeading>
                <div className="bg-white border border-[#E4D6C0] rounded-[10px] overflow-hidden">
                  <div className="bg-[#F6EFE3]/60 border-b border-[#E4D6C0] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#8A5142] font-['Poppins']">
                    {t("key_highlights_table_header", "Description")}
                  </div>
                  <div className="divide-y divide-[#E4D6C0]/60">
                    {highlightsList.map((item, idx) => (
                      <div
                        key={idx}
                        className="px-5 py-3.5 text-sm text-[#2E1B12] leading-relaxed font-medium break-words"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 3. Crop Benefits */}
            {benefitsList.length > 0 && (
              <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
                <SectionHeading>{t("product_modal_crop_benefits", "Crop Benefits")}</SectionHeading>
                <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-5">
                  <div className="divide-y divide-[#E4D6C0]/60">
                    {benefitsList.map((b, i) => {
                      const isObj = typeof b === "object" && b !== null;
                      const title = isObj ? (b.title || b.name || b.label) : null;
                      const desc = isObj ? (b.desc || b.description || b.value || b.details) : String(b);

                      return (
                        <div
                          key={i}
                          className="flex items-start space-x-3 py-3 first:pt-0 last:pb-0"
                        >
                          <Check size={16} className="text-[#6B3B2E] flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                          <div className="text-sm text-[#2E1B12] leading-relaxed font-medium break-words">
                            {title && (
                              <span className="block font-bold text-[#6B3B2E] font-['Poppins'] mb-1">
                                {title}
                              </span>
                            )}
                            {desc && <span>{desc}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* 4. Dosage & Application (Flex-wrap layout dynamically sizing for 1, 2, or 3 cards) */}
            {dosageCards.length > 0 && (
              <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
                <SectionHeading>{t("product_details_dosage_application", "Dosage & Application")}</SectionHeading>
                <div className="flex flex-wrap gap-5">
                  {dosageCards.map((card) => {
                    const IconComp = card.icon;
                    return (
                      <div
                        key={card.key}
                        className="flex-1 min-w-[220px] bg-white border border-[#E4D6C0] rounded-[10px] p-5 text-center flex flex-col justify-between"
                      >
                        <div className="w-9 h-9 mx-auto mb-2.5 rounded-full bg-[#F6EFE3] text-[#6B3B2E] flex items-center justify-center">
                          <IconComp size={18} />
                        </div>
                        <div>
                          <h4 className="text-[11px] font-bold uppercase text-[#8A5142] tracking-wider mb-1 font-['Poppins']">
                            {card.title}
                          </h4>
                          <p className="font-semibold text-[#2E1B12] text-sm whitespace-pre-line break-words">
                            {card.text}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 5. Recommended Crops (Reordered BELOW Dosage & Application) */}
            {cropsList.length > 0 && (
              <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
                <SectionHeading>{t("product_modal_recommended_crops", "Recommended Crops")}</SectionHeading>
                <div className="flex flex-wrap gap-2.5">
                  {cropsList.map((crop, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-3 py-1.5 bg-white border border-[#E4D6C0] rounded-[8px] text-xs font-medium text-[#2E1B12]"
                    >
                      <Sprout size={14} className="text-[#6B3B2E] mr-1.5 flex-shrink-0" />
                      {crop}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* 6. Crop-Cycle Timeline (Blank circle for inactive stages + static subtext) */}
            <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
              <SectionHeading>{t("product_timeline_heading", "Where It Fits in the Crop Cycle")}</SectionHeading>

              {!hasAnyActiveStage ? (
                <div className="bg-white border border-[#E4D6C0] rounded-[10px] p-4 text-center text-[#8A5142] text-xs">
                  <p className="font-semibold text-[#2E1B12] font-['Poppins'] mb-1 text-sm">
                    {t("stage_not_specified_title", "Application Timing Not Specified")}
                  </p>
                  <span>
                    {t(
                      "stage_not_specified_desc",
                      "Specific crop-stage timing is not specified for this product. Please consult the product label or our agronomists for customized guidance."
                    )}
                  </span>
                </div>
              ) : (
                <>
                  <p className="text-xs text-[#8A5142] mb-5">
                    {t("product_timeline_subtext", "Applicability stages derived from product application data:")}
                  </p>

                  <div className="relative py-2">
                    {/* Horizontal line behind circles */}
                    <div className="hidden sm:block absolute top-[30px] left-8 right-8 h-1 bg-[#E4D6C0] -translate-y-1/2 z-0" />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
                      {timelineStages.map((stg, idx) => {
                        const active = getIsTimelineStageActive(realCropStage, realApplicationStage, stg.name);
                        return (
                          <div key={idx} className="flex flex-col items-center text-center">
                            <div
                              className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs transition-all border-2 mb-2 ${
                                active
                                  ? "bg-[#6B3B2E] text-[#F6EFE3] border-[#6B3B2E]"
                                  : "bg-white border-[#E4D6C0]"
                              }`}
                            >
                              {active ? <Check size={18} strokeWidth={3} /> : null}
                            </div>
                            <span className="font-bold text-xs sm:text-sm text-[#2E1B12] font-['Poppins']">
                              {stg.label}
                            </span>
                            <span className="text-[11px] text-[#8A5142] mt-0.5 font-medium">
                              {stg.subtext}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* 7. FAQ Accordion (Transparent FAQ Item Background, Exact Approved Q&As + Icons) */}
            <section className="bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-6 md:p-8">
              <SectionHeading>{t("product_details_faqs", "Frequently Asked Questions")}</SectionHeading>
              <div className="space-y-3">
                {demoFaqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const FaqIcon = faq.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-transparent border border-[#E4D6C0] rounded-[10px] overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between p-4 sm:p-5 text-left focus:outline-none"
                      >
                        <span className="font-bold text-[#2E1B12] text-sm sm:text-base font-['Poppins'] flex items-center">
                          <FaqIcon size={18} className="text-[#B08D57] mr-3 flex-shrink-0" />
                          {faq.q}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="text-[#6B3B2E] flex-shrink-0 ml-2" size={20} />
                        ) : (
                          <ChevronDown className="text-[#8A5142] flex-shrink-0 ml-2" size={20} />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-sm text-[#2E1B12] leading-relaxed border-t border-[#E4D6C0]/50 bg-transparent">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

          </div>
        </div>
      </div>

      {/* 8. FULL-WIDTH "YOU MAY ALSO NEED" SECTION */}
      {relatedProducts.length > 0 && (
        <section className="bg-[#F6EFE3] border-t border-[#E4D6C0] py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <SectionHeading>{t("product_related_heading", "You May Also Need")}</SectionHeading>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((relItem) => (
                <Link
                  key={relItem.id}
                  to={`/products/${relItem.id}`}
                  className="group bg-[#FBF7EF] border border-[#E4D6C0] rounded-[10px] p-5 flex flex-col justify-between hover:border-[#6B3B2E] transition-all"
                >
                  <div className="aspect-square bg-white border border-[#E4D6C0]/50 rounded-[10px] p-4 flex items-center justify-center mb-4 overflow-hidden">
                    {relItem.image_url || relItem.image ? (
                      <img
                        src={resolveMediaUrl(relItem.image_url || relItem.image)}
                        alt={relItem.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Sprout size={44} className="text-[#8A5142] opacity-50" />
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#8A5142] tracking-wider block mb-1">
                      {relItem.category || "Biofertilizer"}
                    </span>
                    <h3 className="font-bold text-base text-[#2E1B12] font-['Poppins'] group-hover:text-[#6B3B2E] transition-colors line-clamp-1">
                      {relItem.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* STICKY FLOATING ENQUIRE NOW BUTTON */}
      <div className="fixed bottom-6 right-6 z-50">
        <Link
          to="/contactus"
          className="inline-flex items-center space-x-2 bg-[#6B3B2E] text-white hover:bg-[#8A5142] px-5 py-3 rounded-full font-bold font-['Poppins'] text-sm shadow-2xl border border-[#E4D6C0] transition-all hover:scale-105"
        >
          <MessageSquare size={16} className="text-[#B08D57]" />
          <span>{t("product_enquire_now", "Enquire Now")}</span>
        </Link>
      </div>
    </div>
  );
}
