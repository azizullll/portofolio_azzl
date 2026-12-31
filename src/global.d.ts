/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_TELEGRAM_BOT_TOKEN?: string;
  readonly VITE_TELEGRAM_CHAT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.glb";
declare module "*.png";

declare module "meshline" {
  import { BufferGeometry, Material, Texture } from "three";

  export class MeshLineGeometry extends BufferGeometry {
    setPoints(points: Float32Array | number[] | THREE.Vector3[]): void;
  }

  export class MeshLineMaterial extends Material {
    color: string;
    map: Texture;
    useMap: boolean;
    resolution: [number, number];
    lineWidth: number;
    depthTest: boolean;
    repeat: [number, number];
  }
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; expires_in?: number; error?: string }) => void;
          }) => {
            callback: (response: { access_token?: string; expires_in?: number; error?: string }) => void;
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

// Augment JSX for R3F custom elements
import type { MeshLineGeometry, MeshLineMaterial } from "meshline";
import type * as THREE from "three";

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: any;
    meshLineMaterial: any;
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshLineGeometry: any;
      meshLineMaterial: any;
    }
  }
}
