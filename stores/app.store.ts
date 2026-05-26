"use client";

import { create } from "zustand";

export type ProjectStatus = "complete" | "analyzing" | "draft" | "review";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: "uploading" | "done" | "error";
}

export interface Project {
  id: string;
  name: string;
  type: string;
  status: ProjectStatus;
  carbonScore: string | null;
  carbonRaw: number | null;
  updatedAt: string;
  analyzing?: boolean;
  analysisProgress?: number;
  analysisStage?: string;
}

export interface BuildingMetadata {
  projectName: string;
  buildingType: string;
  grossFloorArea: string;
  unit: "m2" | "ft2";
  location: string;
  constructionYear: string;
  clientName: string;
  objectives: string[];
}

interface AppStore {
  // View state
  view: "new" | "dashboard";
  setView: (v: "new" | "dashboard") => void;

  // Upload
  uploadedFiles: UploadedFile[];
  addFile: (file: UploadedFile) => void;
  updateFileProgress: (id: string, progress: number, status?: UploadedFile["status"]) => void;
  removeFile: (id: string) => void;

  // Metadata
  metadata: BuildingMetadata;
  setMetadata: (m: Partial<BuildingMetadata>) => void;

  // Analysis
  activeAnalysis: { projectId: string; stage: string; progress: number } | null;
  setActiveAnalysis: (a: AppStore["activeAnalysis"]) => void;
  analysisFiles: string[]; // filenames being used in current analysis
  setAnalysisFiles: (files: string[]) => void;

  // Projects
  projects: Project[];
  addProject: (p: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
}

const DEMO_PROJECTS: Project[] = [
  {
    id: "1",
    name: "Office Tower — Oslo",
    type: "Commercial",
    status: "complete",
    carbonScore: "A+",
    carbonRaw: 12.4,
    updatedAt: "2d ago",
  },
  {
    id: "2",
    name: "Residential Block B",
    type: "Residential",
    status: "analyzing",
    carbonScore: null,
    carbonRaw: null,
    updatedAt: "5h ago",
    analysisProgress: 67,
    analysisStage: "Generating AI diagnosis...",
  },
  {
    id: "3",
    name: "Museum Retrofit",
    type: "Mixed-Use",
    status: "draft",
    carbonScore: null,
    carbonRaw: null,
    updatedAt: "1w ago",
  },
];

export const useAppStore = create<AppStore>((set) => ({
  view: "dashboard",
  setView: (view) => set({ view }),

  uploadedFiles: [],
  addFile: (file) => set((s) => ({ uploadedFiles: [...s.uploadedFiles, file] })),
  updateFileProgress: (id, progress, status) =>
    set((s) => ({
      uploadedFiles: s.uploadedFiles.map((f) =>
        f.id === id ? { ...f, progress, ...(status ? { status } : {}) } : f
      ),
    })),
  removeFile: (id) => set((s) => ({ uploadedFiles: s.uploadedFiles.filter((f) => f.id !== id) })),

  metadata: {
    projectName: "",
    buildingType: "",
    grossFloorArea: "",
    unit: "m2",
    location: "",
    constructionYear: "",
    clientName: "",
    objectives: [],
  },
  setMetadata: (m) => set((s) => ({ metadata: { ...s.metadata, ...m } })),

  activeAnalysis: {
    projectId: "2",
    stage: "Generating AI diagnosis...",
    progress: 67,
  },
  setActiveAnalysis: (activeAnalysis) => set({ activeAnalysis }),
  analysisFiles: [],
  setAnalysisFiles: (analysisFiles) => set({ analysisFiles }),

  projects: DEMO_PROJECTS,
  addProject: (p) => set((s) => ({ projects: [p, ...s.projects] })),
  updateProject: (id, updates) =>
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  deleteProject: (id) =>
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),
}));
