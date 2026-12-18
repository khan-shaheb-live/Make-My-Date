"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { PhotoLimit } from "@/types";
import { GlassCard } from "@/components/ui/glass-card";

const PHOTO_LIMITS: PhotoLimit[] = [5, 10, 15, 20, 25];
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export interface UploadedPhotoItem {
  id: string;
  image_url: string;
  display_order: number;
}

interface StepPhotoUploadProps {
  userId: string;
  experienceId: string;
  photoLimit: PhotoLimit;
  photos: UploadedPhotoItem[];
  onChangeLimit: (limit: PhotoLimit) => void;
  onChangePhotos: (photos: UploadedPhotoItem[]) => void;
}

export function StepPhotoUpload({
  userId,
  experienceId,
  photoLimit,
  photos,
  onChangeLimit,
  onChangePhotos,
}: StepPhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploadSingleFile = async (file: File): Promise<string> => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(
        `"${file.name}" is not supported. Please use JPG, JPEG, PNG, or WEBP.`
      );
    }

    if (!isSupabaseConfigured()) {
      throw new Error(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local to upload photos."
      );
    }

    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${userId}/${experienceId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("experience-photos")
      .upload(filePath, file, { upsert: false });

    if (uploadErr) {
      throw new Error(uploadErr.message);
    }

    const { data } = supabase.storage
      .from("experience-photos")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const remaining = photoLimit - photos.length;
    if (remaining <= 0) {
      setError(
        `You already have ${photoLimit} photos. Remove or replace one, or increase your photo count.`
      );
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    setUploading(true);
    setProgress(0);

    const newItems: UploadedPhotoItem[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const url = await uploadSingleFile(files[i]);
        newItems.push({
          id: crypto.randomUUID(),
          image_url: url,
          display_order: photos.length + i,
        });
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      onChangePhotos([...photos, ...newItems]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      if (newItems.length > 0) {
        onChangePhotos([...photos, ...newItems]);
      }
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleReplaceFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || replaceIndex === null) return;
    setError(null);
    setUploading(true);
    setProgress(35);
    try {
      const url = await uploadSingleFile(fileList[0]);
      const updated = photos.map((p, idx) =>
        idx === replaceIndex ? { ...p, image_url: url } : p
      );
      onChangePhotos(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Replace failed.");
    } finally {
      setUploading(false);
      setProgress(0);
      setReplaceIndex(null);
    }
  };

  const removePhoto = (index: number) => {
    const updated = photos
      .filter((_, idx) => idx !== index)
      .map((p, idx) => ({ ...p, display_order: idx }));
    onChangePhotos(updated);
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    onChangePhotos(copy.map((p, idx) => ({ ...p, display_order: idx })));
  };

  const isComplete = photos.length === photoLimit;

  return (
    <div className="space-y-6">
      <GlassCard className="p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
              <Sparkles className="w-3.5 h-3.5" />
              Step 3 — Upload Your Memories
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#30233B] mt-1">
              Curate Your Exhibition Photographs
            </h2>
            <p className="text-sm text-[#30233B]/65 mt-1">
              Choose how many memories to showcase. Our 3D engine automatically
              arranges and lights them across the museum walls.
            </p>
          </div>

          <div
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 ${
              isComplete
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-white/80 text-[#30233B] border border-[#30233B]/10"
            }`}
          >
            {isComplete && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            <span>
              {photos.length} / {photoLimit} Photos Uploaded
            </span>
          </div>
        </div>

        {/* Photo Limit Selector */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#30233B]/60 mb-2.5">
            Select Exhibition Size
          </p>
          <div className="flex flex-wrap gap-2.5">
            {PHOTO_LIMITS.map((limit) => {
              const active = photoLimit === limit;
              return (
                <button
                  key={limit}
                  type="button"
                  onClick={() => onChangeLimit(limit)}
                  className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white shadow-md"
                      : "bg-white/70 text-[#30233B]/80 hover:bg-white border border-white"
                  }`}
                >
                  {limit} Photos
                  <span className="ml-1.5 text-[11px] opacity-75">
                    ({limit / 5} {limit === 5 ? "Room" : "Rooms"})
                  </span>
                </button>
              );
            })}
          </div>
          {photos.length > photoLimit && (
            <p className="text-xs text-amber-700 mt-2">
              You have {photos.length} photos uploaded. Please remove{" "}
              {photos.length - photoLimit} photo(s) to match {photoLimit}{" "}
              photos.
            </p>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Drag and Drop Uploader */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-3xl border-2 border-dashed p-8 sm:p-10 text-center transition-all cursor-pointer ${
            isDragging
              ? "border-[#FF4F87] bg-[#FF8FB1]/15 scale-[1.01]"
              : "border-[#30233B]/15 bg-white/55 hover:bg-white/80"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              handleReplaceFile(e.target.files);
              e.target.value = "";
            }}
          />

          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-[#FF8FB1]/30 to-[#B69CFF]/30 flex items-center justify-center text-[#FF4F87]">
            {uploading ? (
              <UploadCloud className="w-7 h-7 animate-bounce" />
            ) : (
              <ImagePlus className="w-7 h-7" />
            )}
          </div>

          <p className="font-semibold text-[#30233B]">
            {uploading
              ? `Uploading memories... ${progress}%`
              : "Drag & drop your photographs here, or click to browse"}
          </p>
          <p className="text-xs text-[#30233B]/55 mt-1">
            Supports JPG, JPEG, PNG, and WEBP •{" "}
            {Math.max(0, photoLimit - photos.length)} remaining
          </p>

          {uploading && (
            <div className="max-w-xs mx-auto mt-4 h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </GlassCard>

      {/* Uploaded Photos Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {photos.map((photo, idx) => (
            <GlassCard
              key={photo.id}
              className="p-2.5 flex flex-col gap-2 group relative"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black/5">
                <img
                  src={photo.image_url}
                  alt={`Memory ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-semibold backdrop-blur-sm">
                  #{idx + 1}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1 px-0.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, -1)}
                    title="Move earlier"
                    className="p-1.5 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, 1)}
                    title="Move later"
                    className="p-1.5 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceIndex(idx);
                      replaceInputRef.current?.click();
                    }}
                    title="Replace photo"
                    className="p-1.5 rounded-lg hover:bg-white text-[#8B5CF6] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    title="Remove photo"
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
