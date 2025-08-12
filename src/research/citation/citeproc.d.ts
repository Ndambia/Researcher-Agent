declare module 'citeproc' {
  export interface ISys {
    retrieveLocale: (lang: string) => string;
    retrieveItem: (id: string) => Item | null;
  }

  export class Engine {
    constructor(sys: ISys, style: string);
    updateLocale(): void;
    updateItems(ids: string[]): void;
    makeBibliography(): [any, string[]]; // Simplified return type for now
  }

  export interface Item {
    id: string;
    type: string;
    title?: string;
    author?: { family: string; given: string }[];
    issued?: { 'date-parts': number[][] };
    URL?: string;
    publisher?: string;
    // Add other CSL-JSON properties as needed
    [key: string]: any;
  }
}