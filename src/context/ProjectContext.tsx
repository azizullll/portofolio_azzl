import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { AZIZUL_PROJECTS } from "../data/projects";

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectPartner {
  name: string;
  logo: string;
}

export interface ProjectData {
  id: string;
  name: string;
  desc: string;
  color: string;
  mockup: "phones" | "browser" | "laptop" | "phone";
  numberColor: string;
  category?: string;
  image?: string;
  thumbnail?: string;
  youtubeUrl?: string;
  description?: string;
  features?: string[];
  developedBy?: string[];
  links?: ProjectLink[];
  partners?: ProjectPartner[];
  sortOrder?: number;
}

const PROJECTS_COL = "projects";

const NOT_CONFIGURED_MSG =
  "Supabase is not configured. Edit src/data/projects.ts for static content.";

/** Static projects used when Supabase is not configured */
export const STATIC_PROJECTS: ProjectData[] = AZIZUL_PROJECTS.map((p, i) => ({
  ...p,
  id: `static-project-${i + 1}`,
  sortOrder: AZIZUL_PROJECTS.length - i,
}));

/** Compress image client-side before uploading */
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

interface ProjectContextType {
  projects: ProjectData[];
  loading: boolean;
  addProject: (project: Omit<ProjectData, "id">) => Promise<void>;
  updateProject: (id: string, project: Partial<ProjectData>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  uploadImage: (file: File) => Promise<string>;
  refreshProjects: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setProjects(STATIC_PROJECTS);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from(PROJECTS_COL)
        .select('*')
        .order('sortOrder', { ascending: false });
        
      if (error) throw error;
      const mapped = (data || []).map((p: any) => ({
        ...p,
        thumbnail: p.thumbnail || (p.youtubeUrl && p.image ? p.image : undefined),
      }));
      setProjects(mapped as ProjectData[]);
    } catch (err) {
      console.error("Fetch projects error:", err);
      setProjects(STATIC_PROJECTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const addProject = async (project: Omit<ProjectData, "id">) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const clean: Record<string, unknown> = { sortOrder: Date.now(), ...project };
    if (clean.youtubeUrl && clean.thumbnail && !clean.image) {
      clean.image = clean.thumbnail;
    }
    for (const [k, v] of Object.entries(clean)) {
      if (v === undefined) delete clean[k];
    }
    
    let { data, error } = await supabase
      .from(PROJECTS_COL)
      .insert(clean)
      .select()
      .single();

    // If 'thumbnail' column does not exist in the Supabase schema (PGRST204), retry without it
    if (error && error.code === 'PGRST204' && 'thumbnail' in clean) {
      const { thumbnail: _t, ...cleanWithoutThumb } = clean;
      const retry = await supabase
        .from(PROJECTS_COL)
        .insert(cleanWithoutThumb)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }
      
    if (error) throw error;
    const finalData = {
      ...(data as ProjectData),
      thumbnail: (data as any)?.thumbnail || project.thumbnail || (project.youtubeUrl && project.image ? project.image : undefined),
    };
    setProjects((prev) => [...prev, finalData]);
  };

  const updateProject = async (id: string, project: Partial<ProjectData>) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const clean: Record<string, unknown> = { ...project };
    if (clean.youtubeUrl && clean.thumbnail && !clean.image) {
      clean.image = clean.thumbnail;
    }
    for (const [k, v] of Object.entries(clean)) {
      if (v === undefined) delete clean[k];
    }
    
    let { data, error } = await supabase
      .from(PROJECTS_COL)
      .update(clean)
      .eq('id', id)
      .select()
      .single();

    // If 'thumbnail' column does not exist in the Supabase schema (PGRST204), retry without it
    if (error && error.code === 'PGRST204' && 'thumbnail' in clean) {
      const { thumbnail: _t, ...cleanWithoutThumb } = clean;
      const retry = await supabase
        .from(PROJECTS_COL)
        .update(cleanWithoutThumb)
        .eq('id', id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }
      
    if (error) throw error;
    const finalData = {
      ...(data as ProjectData),
      thumbnail: (data as any)?.thumbnail || project.thumbnail || (project.youtubeUrl && project.image ? project.image : undefined),
    };
    setProjects((prev) => prev.map((p) => (p.id === id ? finalData : p)));
  };

  const deleteProject = async (id: string) => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const { error } = await supabase
      .from(PROJECTS_COL)
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const uploadImage = async (file: File): Promise<string> => {
    if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MSG);
    const compressed = await compressImage(file, 800, 0.6);
    const extension = compressed.type === "image/webp" ? ".webp" : "";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const safeBaseName = baseName.replace(/[^a-zA-Z0-9]/g, "-").replace(/-+/g, "-").toLowerCase();
    const fileName = `${Date.now()}-${safeBaseName}${extension}`;
    const uploadFile = new File([compressed], fileName, {
      type: compressed.type || file.type,
    });
    
    const { error } = await supabase.storage
      .from('portfolio-images')
      .upload(`projects/${fileName}`, uploadFile, {
        cacheControl: '3600',
        upsert: false
      });
      
    if (error) throw error;
    
    const { data: publicUrlData } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(`projects/${fileName}`);
      
    return publicUrlData.publicUrl;
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        loading,
        addProject,
        updateProject,
        deleteProject,
        uploadImage,
        refreshProjects: fetchProjects,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error("useProjects must be used within ProjectProvider");
  return ctx;
}
