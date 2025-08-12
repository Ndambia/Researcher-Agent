declare module 'citation-js' {
  import { Item } from 'citeproc'; // Assuming citeproc.d.ts is correctly defined and exports Item

  class Cite {
    constructor(data: Item[] | object | string);
    format(formatType: string): string;
    // Add other methods as needed
  }

  export = Cite;
}