// Minimal local type declarations for React 19.
// This sandbox has react / react-dom installed but not @types/react. If you install
// @types/react and @types/react-dom (listed in package.json), DELETE this file.

declare module 'react' {
  export type ReactNode = any;
  export type ReactElement = any;
  export type CSSProperties = { [key: string]: string | number | undefined };
  export interface SVGAttributes<T> { [k: string]: any }
  export interface HTMLAttributes<T> { [k: string]: any }
  export type ComponentType<P = {}> = FC<P>;
  export type Key = string | number;
  export type FC<P = {}> = (props: P) => ReactElement | null;
  export type Dispatch<A> = (value: A) => void;
  export type SetStateAction<S> = S | ((prev: S) => S);
  export interface RefObject<T> { current: T | null }
  export interface MutableRefObject<T> { current: T }
  export interface Context<T> { Provider: FC<{ value: T; children?: ReactNode }> }
  export interface SyntheticEvent<T = Element> {
    currentTarget: T; target: EventTarget; clientX: number; clientY: number; key: string;
    preventDefault(): void; stopPropagation(): void;
  }
  export type MouseEvent<T = Element> = SyntheticEvent<T>;
  export type ChangeEvent<T = Element> = SyntheticEvent<T> & { target: T & { value: string; checked: boolean } };
  export function useState<S>(init: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
  export function useEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useLayoutEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useMemo<T>(fn: () => T, deps: readonly unknown[]): T;
  export function useCallback<T extends (...a: any[]) => any>(fn: T, deps: readonly unknown[]): T;
  export function useRef<T>(init: T): MutableRefObject<T>;
  export function useRef<T>(init: T | null): RefObject<T>;
  export function useContext<T>(ctx: Context<T>): T;
  export function createContext<T>(def: T): Context<T>;
  export function useId(): string;
  export const Fragment: any;
  export const Component: any;
  export const StrictMode: any;
  const React: any;
  export default React;
}
declare module 'react/jsx-runtime' {
  export const jsx: any; export const jsxs: any; export const Fragment: any;
}
declare module 'react-dom/client' {
  export function createRoot(el: Element): { render(node: any): void };
}
declare module '*.css';
declare namespace JSX {
  interface IntrinsicAttributes { key?: any }
  interface Element {}
  interface IntrinsicElements { [tag: string]: any }
}
