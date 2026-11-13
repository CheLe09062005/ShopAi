// src/types/vision-camera.d.ts
import 'react-native-vision-camera';

declare module 'react-native-vision-camera' {
  export interface Code {
    value?: string;
    type?: string;
    frame?: any;
  }

  export interface CodeScanner {
    codeTypes: string[];
    onCodeScanned: (codes: Code[]) => void;
  }

  export function useCodeScanner(options: CodeScanner): CodeScanner;

  export interface CameraProps {
    codeScanner?: CodeScanner;
  }
}