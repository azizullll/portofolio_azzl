import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { AZIZUL_ACHIEVEMENTS } from "../data/achievements";

export interface AchievementData {
  id: string;
  text: string;
  image?: string;
  logo?: string;
  sortOrder?: number;
}

const ACHIEVEMENTS_COL = "achievements";

const NOT_CONFIGURED_MSG =
  "Supabase is not configured. Edit src/data/achievements.ts for static content.";

function compressImage(file: File, maxSize: number, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (file.type === "image/svg+xml" || file.type === "image/gif") {
      return resolve(file);
    }
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        const ratio = Math.min(maxSize / width, maxSize / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Compression failed"));
        },
        "image/webp",
        quality
      );
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}

interface AchievementContextType {
  achievements: AchievementData[];
  loading: boolean;
  addAchievement: (text: string, image?: string, logo?: string) => Promise<void>;
  updateAchievement: (id: string, text: string, image?: string, logo?: string) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;
  uploadImage: (file: File) => Promise<string>;
  uploadDocument: (file: File) => Promise<string>;
  refreshAchievements: () => Promise<void>;
}

const AchievementContext = createContext<AchievementContextType | null>(null);

export function AchievementProvider({ children }: { children: ReactNode }) {
  const [achievements, setAchievements] = useState<AchievementData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAchievements = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setAchievements(AZIZUL_ACHIEVEMENTS);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from(ACHIEVEMENTS_COL)
        .select('*')
        .order('sortOrder', { ascending: true });
        
      if (error) throw error;
      setAchievements(data as AchievementData[]);
    } catch (err) {
      console.error("Fetch achievements error:", err);
      setAchievements(AZIZUL_ACHIEVEMENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  const addAchievement = async (text: string, image?: string, logo?: string) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const clean: Record<string, unknown> = { text, sortOrder: Date.now() };
    if (image) clean.image = image;
    if (logo) clean.logo = logo;
    
    const { data, error } = await supabase
      .from(ACHIEVEMENTS_COL)
      .insert(clean)
      .select()
      .single();
      
    if (error) throw error;
    setAchievements((prev) => [...prev, data as AchievementData]);
  };

  const updateAchievement = async (id: string, text: string, image?: string, logo?: string) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const clean: Record<string, unknown> = { text };
    clean.image = image ?? null;
    clean.logo = logo ?? null;
    
    const { data, error } = await supabase
      .from(ACHIEVEMENTS_COL)
      .update(clean)
      .eq('id', id)
      .select()
      .single();
      
    if (error) throw error;
    setAchievements((prev) => prev.map((a) => (a.id === id ? (data as AchievementData) : a)));
  };

  const deleteAchievement = async (id: string) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const { error } = await supabase
      .from(ACHIEVEMENTS_COL)
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    setAchievements((prev) => prev.filter((a) => a.id !== id));
  };

  const uploadImage = async (file: File): Promise<string> => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const compressed = await compressImage(file, 1200, 0.75);
    const extension = compressed.type === "image/webp" ? ".webp" : "";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const safeBaseName = baseName.replace(/[^a-zA-Z0-9]/g, "-").replace(/-+/g, "-").toLowerCase();
    const fileName = `${Date.now()}-${safeBaseName}${extension}`;
    const uploadFile = new File([compressed], fileName, {
      type: compressed.type || file.type,
    });
    
    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(`achievements/${fileName}`, uploadFile, {
        cacheControl: '3600',
        upsert: false
      });
      
    if (error) throw error;
    
    const { data: publicUrlData } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(`achievements/${fileName}`);
      
    return publicUrlData.publicUrl;
  };

  const uploadDocument = async (file: File): Promise<string> => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const extension = file.name.substring(file.name.lastIndexOf("."));
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const safeBaseName = baseName.replace(/[^a-zA-Z0-9]/g, "-").replace(/-+/g, "-").toLowerCase();
    const fileName = `${Date.now()}-${safeBaseName}${extension}`;
    
    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(`documents/${fileName}`, file, {
        cacheControl: '3600',
        upsert: false
      });
      
    if (error) throw error;
    
    const { data: publicUrlData } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(`documents/${fileName}`);
      
    return publicUrlData.publicUrl;
  };

  return (
    <AchievementContext.Provider
      value={{
        achievements,
        loading,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        uploadImage,
        uploadDocument,
        refreshAchievements: fetchAchievements,
      }}
    >
      {children}
    </AchievementContext.Provider>
  );
}

export function useAchievements() {
  const ctx = useContext(AchievementContext);
  if (!ctx)
    throw new Error("useAchievements must be used within AchievementProvider");
  return ctx;
}
