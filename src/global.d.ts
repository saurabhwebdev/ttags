/// <reference types="vite/client" />

// Declaration for raw file imports
declare module '*.js?raw' {
  const content: string;
  export default content;
}

declare module '*.ts?raw' {
  const content: string;
  export default content;
}

declare module '*.css?raw' {
  const content: string;
  export default content;
}
