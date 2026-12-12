"use server";

import { z } from "zod";
import { verifyAdminSession } from "@/lib/auth/verifyAdminSession";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  createProductSchema,
  updateProductSchema,
  archiveProductSchema,
  reorderProductsSchema,
} from "@/lib/validations/product.schema";

const toggleProductPublishSchema = z.object({
  productId: z.string().uuid("Invalid product ID. Must be a valid UUID."),
  newPublishedState: z.boolean({
    required_error: "newPublishedState is required.",
    invalid_type_error: "newPublishedState must be a boolean.",
  }),
});

const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function revalidateProductCatalogue(slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/products/[slug]", "page");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
  revalidatePath("/request-quote");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/products");
}

export async function toggleProductPublishAction(rawProductId: string, rawNewPublishedState: boolean) {
  const { admin } = await verifyAdminSession("admin");

  const parseResult = toggleProductPublishSchema.safeParse({
    productId: rawProductId,
    newPublishedState: rawNewPublishedState,
  });

  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors.map((e) => e.message).join("; "),
    };
  }

  const { productId, newPublishedState } = parseResult.data;
  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || headerList.get("x-forwarded-for") || "unknown";

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("set_product_published_atomic", {
    p_product_id: productId,
    p_new_published_state: newPublishedState,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[toggleProductPublishAction] Atomic RPC Error:", error);
    return { success: false, error: "Failed to update product visibility." };
  }

  revalidateProductCatalogue();

  return { success: true, ...data };
}

export async function getAdminProductsAction() {
  const [, supabase] = await Promise.all([
    verifyAdminSession("viewer"),
    createServerSupabaseClient(),
  ]);

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, category, image_url, storage_path, sort_order, is_published, is_archived"
    )
    .order("sort_order", { ascending: true })
    .limit(200);

  if (error) {
    console.error("[getAdminProductsAction] Query Error:", error);
    throw new Error("Failed to load products.");
  }

  return data || [];
}

export async function createProductAction(formData: FormData) {
  const { admin } = await verifyAdminSession("admin");

  const rawName = formData.get("name")?.toString() || "";
  const rawSlug = formData.get("slug")?.toString() || "";
  const rawDescription = formData.get("description")?.toString() || "";
  const rawCategory = formData.get("category")?.toString() || "";
  const rawSortOrder = formData.get("sort_order")?.toString() || "0";
  const rawIsPublished = formData.get("is_published")?.toString() === "true";
  const imageFile = formData.get("image_file") as File | null;

  let uploadedImageUrl: string | null = null;
  let uploadedStoragePath: string | null = null;

  // Handle Supabase Storage upload if image provided
  if (imageFile && imageFile.size > 0) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(imageFile.type)) {
      return {
        success: false,
        error: "Invalid image format. Allowed formats: JPEG, PNG, WebP.",
      };
    }

    if (imageFile.size > MAX_IMAGE_FILE_SIZE) {
      return {
        success: false,
        error: "Image exceeds 5MB size limit.",
      };
    }

    const fileExt = imageFile.name.split(".").pop() || "jpg";
    const storagePath = `commodities/${rawSlug}-${Date.now()}.${fileExt}`;

    try {
      const serviceClient = createServiceRoleClient();
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await serviceClient.storage
        .from("product-images")
        .upload(storagePath, buffer, {
          contentType: imageFile.type,
          upsert: true,
        });

      if (uploadError) {
        console.error("[createProductAction] Storage upload error:", uploadError);
        return { success: false, error: "Failed to upload commodity image to storage." };
      }

      uploadedStoragePath = storagePath;
      const { data: publicData } = serviceClient.storage
        .from("product-images")
        .getPublicUrl(storagePath);
      uploadedImageUrl = publicData.publicUrl;
    } catch (err) {
      console.error("[createProductAction] Image processing exception:", err);
      return { success: false, error: "Error processing commodity image." };
    }
  }

  const parseResult = createProductSchema.safeParse({
    name: rawName,
    slug: rawSlug,
    description: rawDescription || null,
    category: rawCategory,
    sort_order: parseInt(rawSortOrder, 10) || 0,
    is_published: rawIsPublished,
    image_url: uploadedImageUrl,
    storage_path: uploadedStoragePath,
  });

  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors.map((e) => e.message).join("; "),
    };
  }

  const valid = parseResult.data;
  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || headerList.get("x-forwarded-for") || "unknown";

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("create_product_atomic", {
    p_name: valid.name,
    p_slug: valid.slug,
    p_description: valid.description || "",
    p_category: valid.category,
    p_image_url: valid.image_url || null,
    p_storage_path: valid.storage_path || null,
    p_sort_order: valid.sort_order,
    p_is_published: valid.is_published,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[createProductAction] Atomic RPC Error:", error);
    const isDuplicateSlug = error.message?.toLowerCase().includes("already exists");
    return {
      success: false,
      error: isDuplicateSlug
        ? "A commodity with this URL slug already exists."
        : "Failed to create commodity. Please verify your inputs.",
    };
  }

  revalidateProductCatalogue(valid.slug);

  return { success: true, ...data };
}

export async function updateProductAction(formData: FormData) {
  const { admin } = await verifyAdminSession("admin");

  const rawId = formData.get("id")?.toString() || "";
  const rawName = formData.get("name")?.toString() || "";
  const rawSlug = formData.get("slug")?.toString() || "";
  const rawDescription = formData.get("description")?.toString() || "";
  const rawCategory = formData.get("category")?.toString() || "";
  const rawSortOrder = formData.get("sort_order")?.toString() || "0";
  const rawIsPublished = formData.get("is_published")?.toString() === "true";
  const existingImageUrl = formData.get("existing_image_url")?.toString() || null;
  const existingStoragePath = formData.get("existing_storage_path")?.toString() || null;
  const imageFile = formData.get("image_file") as File | null;

  let finalImageUrl: string | null = existingImageUrl;
  let finalStoragePath: string | null = existingStoragePath;

  // Handle new file upload if provided
  if (imageFile && imageFile.size > 0) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(imageFile.type)) {
      return {
        success: false,
        error: "Invalid image format. Allowed formats: JPEG, PNG, WebP.",
      };
    }

    if (imageFile.size > MAX_IMAGE_FILE_SIZE) {
      return {
        success: false,
        error: "Image exceeds 5MB size limit.",
      };
    }

    const fileExt = imageFile.name.split(".").pop() || "jpg";
    const storagePath = `commodities/${rawSlug}-${Date.now()}.${fileExt}`;

    try {
      const serviceClient = createServiceRoleClient();
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { error: uploadError } = await serviceClient.storage
        .from("product-images")
        .upload(storagePath, buffer, {
          contentType: imageFile.type,
          upsert: true,
        });

      if (uploadError) {
        console.error("[updateProductAction] Storage upload error:", uploadError);
        return { success: false, error: "Failed to upload new commodity image." };
      }

      finalStoragePath = storagePath;
      const { data: publicData } = serviceClient.storage
        .from("product-images")
        .getPublicUrl(storagePath);
      finalImageUrl = publicData.publicUrl;
    } catch (err) {
      console.error("[updateProductAction] Image processing error:", err);
      return { success: false, error: "Error processing new commodity image." };
    }
  }

  const parseResult = updateProductSchema.safeParse({
    id: rawId,
    name: rawName,
    slug: rawSlug,
    description: rawDescription || null,
    category: rawCategory,
    sort_order: parseInt(rawSortOrder, 10) || 0,
    is_published: rawIsPublished,
    image_url: finalImageUrl,
    storage_path: finalStoragePath,
  });

  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors.map((e) => e.message).join("; "),
    };
  }

  const valid = parseResult.data;
  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || headerList.get("x-forwarded-for") || "unknown";

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("update_product_atomic", {
    p_product_id: valid.id,
    p_name: valid.name,
    p_slug: valid.slug,
    p_description: valid.description || "",
    p_category: valid.category,
    p_image_url: valid.image_url || null,
    p_storage_path: valid.storage_path || null,
    p_sort_order: valid.sort_order,
    p_is_published: valid.is_published,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[updateProductAction] Atomic RPC Error:", error);
    const isDuplicateSlug = error.message?.toLowerCase().includes("already uses slug");
    return {
      success: false,
      error: isDuplicateSlug
        ? "Another commodity already uses this URL slug."
        : "Failed to update commodity.",
    };
  }

  revalidateProductCatalogue(valid.slug);

  return { success: true, ...data };
}

export async function archiveProductAction(productId: string) {
  const { admin } = await verifyAdminSession("admin");

  const parseResult = archiveProductSchema.safeParse({ productId });
  if (!parseResult.success) {
    return { success: false, error: "Invalid product UUID." };
  }

  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || headerList.get("x-forwarded-for") || "unknown";

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("archive_product_atomic", {
    p_product_id: productId,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[archiveProductAction] Atomic RPC Error:", error);
    return { success: false, error: "Failed to archive commodity." };
  }

  revalidateProductCatalogue();

  return { success: true, ...data };
}

export async function reorderProductsAction(mappings: Array<{ id: string; sort_order: number }>) {
  const { admin } = await verifyAdminSession("admin");

  const parseResult = reorderProductsSchema.safeParse({ mappings });
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.errors.map((e) => e.message).join("; "),
    };
  }

  const headerList = await headers();
  const clientIp = headerList.get("x-real-ip") || headerList.get("x-forwarded-for") || "unknown";

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("reorder_products_atomic", {
    p_order_mappings: mappings,
    p_admin_id: admin.id,
    p_ip_address: clientIp,
  });

  if (error) {
    console.error("[reorderProductsAction] Atomic RPC Error:", error);
    return { success: false, error: "Failed to reorder commodities." };
  }

  revalidateProductCatalogue();

  return { success: true, ...data };
}
