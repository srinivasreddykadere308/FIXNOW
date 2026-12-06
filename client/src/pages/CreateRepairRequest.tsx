
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

interface ServiceCategory {
  id: number;
  name: string;
}

interface CustomerAddress {
  id: number;
  label?: string | null;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export default function CreateRepairRequest() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [addressId, setAddressId] = useState("");

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load categories and customer addresses.
  useEffect(() => {
    let active = true;

    async function loadFormData() {
      try {
        setError("");

        const [categoryResponse, addressResponse] = await Promise.all([
          api.get<ApiResponse<ServiceCategory[]>>(
            "/service-categories"
          ),
          api.get<ApiResponse<{ addresses: CustomerAddress[] }>>(
            "/addresses"
          ),
        ]);

        if (!active) return;

        const categoryData = categoryResponse.data.data;
        const addressData = addressResponse.data.data?.addresses;

        setCategories(
          Array.isArray(categoryData) ? categoryData : []
        );

        setAddresses(
          Array.isArray(addressData) ? addressData : []
        );
      } catch {
        if (active) {
          setError(
            "Unable to load service categories or addresses. Please sign in again or refresh the page."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadFormData();

    return () => {
      active = false;
    };
  }, []);

  // Generate image previews and clean them up.
  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  // Select and validate photos/videos.
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    const validFiles: File[] = [];
    const problems: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        problems.push(`${file.name}: unsupported file type.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        problems.push(`${file.name}: file exceeds 25 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles((previous) => [...previous, ...validFiles]);
    setError(problems.join(" "));
    setMessage("");

    event.target.value = "";
  }

  // Remove a selected file.
  function removeFile(index: number) {
    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  }

  // Submit repair request and upload media.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!categoryId) {
      setError("Please select a service category.");
      return;
    }

    if (!addressId) {
      setError("Please select a saved address.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError("Please enter the problem title and description.");
      return;
    }

    setSubmitting(true);

    let requestCreated = false;

    try {
      // Step 1: Create repair request.
      const response = await api.post("/repair-requests", {
        title: title.trim(),
        description: description.trim(),
        categoryId: Number(categoryId),
        addressId: Number(addressId),
      });

      const requestId = Number(
        response.data?.data?.id ?? response.data?.id
      );

      if (!Number.isInteger(requestId) || requestId <= 0) {
        setMessage(
          "Repair request may have been created, but no request ID was returned. Media was not uploaded."
        );
        return;
      }

      requestCreated = true;

      // Step 2: Upload media files individually.
      const failedFiles: string[] = [];

      for (let index = 0; index < selectedFiles.length; index++) {
        const file = selectedFiles[index];

        setMessage(
          `Request created. Uploading file ${index + 1} of ${selectedFiles.length}...`
        );

        try {
          const formData = new FormData();
          formData.append("media", file);

          await api.post(
            `/media/repair-requests/${requestId}`,
            formData
          );
        } catch {
          failedFiles.push(file.name);
        }
      }

      // Step 3: Show final result.
      if (failedFiles.length > 0) {
        setMessage(
          `Repair request #${requestId} created. Some files could not be uploaded.`
        );

        setError(
          `Upload failed for: ${failedFiles.join(", ")}.`
        );

        return;
      }

      setMessage(
        selectedFiles.length > 0
          ? `Repair request #${requestId} and all media uploaded successfully!`
          : `Repair request #${requestId} created successfully!`
      );

      window.setTimeout(() => {
        navigate("/customer");
      }, 1800);
    } catch (err: unknown) {
      const apiMessage =
        err && typeof err === "object" && "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      if (requestCreated) {
        setError(
          "Your repair request was created, but an additional operation failed. Check your repair requests before trying again."
        );
      } else {
        setError(
          apiMessage || "Could not create your repair request."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        Loading service categories and saved addresses...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate("/customer")}
        className="mb-5 text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        ← Back to dashboard
      </button>

      <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Create Repair Request
        </h1>

        <p className="mt-2 text-slate-600">
          Describe the issue, select your repair address, and optionally
          attach photos or videos.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-700"
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Service Category */}
          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Service Category
            </label>

            <select
              id="category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
            >
              <option value="">Select a service</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {categories.length === 0 && (
              <p className="mt-2 text-sm text-amber-700">
                No service categories were found.
              </p>
            )}
          </div>

          {/* Problem Title */}
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Problem Title
            </label>

            <input
              id="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Kitchen tap is leaking"
              maxLength={150}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          {/* Problem Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Describe the Problem
            </label>

            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explain what happened and what needs to be repaired..."
              rows={5}
              required
              className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3"
            />
          </div>

          {/* Repair Address */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="address"
                className="block text-sm font-medium text-slate-700"
              >
                Repair Address
              </label>

              <button
                type="button"
                onClick={() => navigate("/customer/add-address")}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                + Add New Address
              </button>
            </div>

            <select
              id="address"
              value={addressId}
              onChange={(event) => setAddressId(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3"
            >
              <option value="">Select a saved address</option>

              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {[
                    address.label || "Address",
                    address.addressLine,
                    address.city,
                    address.state,
                    address.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </option>
              ))}
            </select>

            {addresses.length === 0 && (
              <p className="mt-2 text-sm text-amber-700">
                No saved addresses found. Please add an address first.
              </p>
            )}
          </div>

          {/* Media Upload */}
          <div>
            <label
              htmlFor="media"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Photos or Videos (Optional)
            </label>

            <p className="mb-3 text-sm text-slate-500">
              JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV. Maximum 25 MB per file.
            </p>

            <input
              id="media"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={handleFileChange}
              disabled={submitting}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />

            {selectedFiles.length > 0 && (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  Selected files ({selectedFiles.length})
                </p>

                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center gap-4 rounded-lg border border-slate-200 p-3"
                  >
                    {file.type.startsWith("image/") ? (
                      <img
                        src={previewUrls[index]}
                        alt={`Preview of ${file.name}`}
                        className="h-16 w-16 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-slate-100 text-blue-600">
                        <span className="text-xs font-semibold">
                          VIDEO
                        </span>
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="break-all text-sm font-medium text-slate-800">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      disabled={submitting}
                      className="shrink-0 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={
              submitting ||
              categories.length === 0 ||
              addresses.length === 0
            }
            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting Request..." : "Submit Repair Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
