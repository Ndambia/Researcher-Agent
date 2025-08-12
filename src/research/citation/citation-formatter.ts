import { Citation, Person } from '../types';
import * as CSL from 'citeproc';

// Define a simple CSL style for demonstration (e.g., APA)
// In a real application, these would be loaded from CSL files.
const cslStyles: { [key: string]: string } = {
  apa: `<?xml version="1.0" encoding="utf-8"?>
<style xmlns="http://purl.org/net/xbiblio/csl" class="note" version="1.0" demote-non-dropping-particle="never" default-locale="en-US">
  <info>
    <title>American Psychological Association 7th edition</title>
    <title-short>APA</title-short>
    <id>http://www.zotero.org/styles/apa</id>
    <link href="http://www.zotero.org/styles/apa" rel="self"/>
    <link href="http://www.apastyle.org/manual/index.html" rel="documentation"/>
    <category citation-format="author-date"/>
    <category field="psychology"/>
    <summary>The APA style is a widely used author-date style for citing sources in academic writing, particularly in the social sciences.</summary>
    <updated>2023-08-01T00:00:00+00:00</updated>
    <rights license="http://creativecommons.org/licenses/by-sa/3.0/">This work is licensed under a Creative Commons Attribution-ShareAlike 3.0 License</rights>
  </info>
  <locale xml:lang="en-US">
    <terms>
      <term name="et-al">et al.</term>
      <term name="no date" form="short">n.d.</term>
    </terms>
  </locale>
  <macro name="author">
    <names variable="author">
      <name name-as-sort-order="first" initialize-with=". " and="symbol" delimiter-precedes-last="always"/>
      <label form="short" prefix=", " text-case="lowercase"/>
      <substitute>
        <names variable="editor"/>
        <names variable="translator"/>
        <text macro="title"/>
      </substitute>
    </names>
  </macro>
  <macro name="editor">
    <names variable="editor">
      <name name-as-sort-order="first" initialize-with=". " and="symbol" delimiter-precedes-last="always"/>
      <label form="short" prefix=", " text-case="lowercase"/>
    </names>
  </macro>
  <macro name="title">
    <choose>
      <if type="book">
        <text variable="title" font-style="italic"/>
      </if>
      <else-if type="webpage">
        <text variable="title"/>
      </else-if>
      <else>
        <text variable="title"/>
      </else>
    </choose>
  </macro>
  <macro name="publisher">
    <group delimiter=": ">
      <text variable="publisher-place"/>
      <text variable="publisher"/>
    </group>
  </macro>
  <macro name="year-date">
    <choose>
      <if variable="issued">
        <date variable="issued">
          <date-part name="year"/>
        </date>
      </if>
      <else>
        <text term="no date" form="short"/>
      </else>
    </choose>
  </macro>
  <macro name="locators">
    <group delimiter=", ">
      <text variable="volume" prefix="Vol. "/>
      <text variable="issue" prefix="No. "/>
      <text variable="page" prefix="pp. "/>
    </group>
  </macro>
  <citation et-al-min="6" et-al-use-first="1" disambiguate-add-year-suffix="true" disambiguate-add-names="true" disambiguate-add-givenname="true" collapse="year" givenname-disambiguation-rule="primary-name">
    <layout prefix="(" suffix=")" delimiter="; ">
      <group delimiter=", ">
        <text macro="author" form="short"/>
        <text macro="year-date"/>
      </group>
    </layout>
  </citation>
  <bibliography hanging-indent="true" et-al-min="21" et-al-use-first="19" entry-spacing="0" line-spacing="2">
    <sort>
      <key macro="author"/>
      <key variable="issued"/>
    </sort>
    <layout>
      <group delimiter=". ">
        <text macro="author"/>
        <text macro="year-date" prefix="(" suffix=")"/>
        <text macro="title"/>
        <text macro="editor"/>
        <text macro="publisher"/>
        <text macro="locators"/>
      </group>
      <text variable="URL" prefix=". "/>
    </layout>
  </bibliography>
</style>`,
  // Add more styles (MLA, Chicago) here if needed, or load from external files
};

// A simple locale for demonstration
const enUSLocale = `<?xml version="1.0" encoding="utf-8"?>
<locale xmlns="http://purl.org/net/xbiblio/csl" version="1.0" xml:lang="en-US">
  <style-options punctuation-in-quote="true"/>
  <date form="text">
    <date-part name="month" suffix=" "/>
    <date-part name="day" suffix=", "/>
    <date-part name="year"/>
  </date>
  <date form="numeric">
    <date-part name="month" suffix="/"/>
    <date-part name="day" suffix="/"/>
    <date-part name="year"/>
  </date>
  <date form="numeric-short">
    <date-part name="month" form="numeric-leading-zeros" suffix="/"/>
    <date-part name="day" form="numeric-leading-zeros" suffix="/"/>
    <date-part name="year" form="short"/>
  </date>
  <date form="iso">
    <date-part name="year"/>
    <date-part name="month" prefix="-"/>
    <date-part name="day" prefix="-"/>
  </date>
  <terms>
    <term name="accessed">accessed</term>
    <term name="and">and</term>
    <term name="and others">and others</term>
    <term name="anonymous">anonymous</term>
    <term name="anonymous" form="short">anon.</term>
    <term name="at">at</term>
    <term name="available at">available at</term>
    <term name="by">by</term>
    <term name="circa">circa</term>
    <term name="circa" form="short">c.</term>
    <term name="cited">cited</term>
    <term name="citing">citing</term>
    <term name="collection">collection</term>
    <term name="edition">edition</term>
    <term name="edition" form="short">ed.</term>
    <term name="editor">editor</term>
    <term name="editor" form="short">ed.</term>
    <term name="editors">editors</term>
    <term name="editors" form="short">eds.</term>
    <term name="et-al">et al.</term>
    <term name="forthcoming">forthcoming</term>
    <term name="ibid">ibid.</term>
    <term name="in">in</term>
    <term name="in press">in press</term>
    <term name="internet">internet</term>
    <term name="interview">interview</term>
    <term name="issue">issue</term>
    <term name="issue" form="short">no.</term>
    <term name="loc. cit.">loc. cit.</term>
    <term name="no date">no date</term>
    <term name="no date" form="short">n.d.</term>
    <term name="no place">no place</term>
    <term name="no place" form="short">n.p.</term>
    <term name="no publisher">no publisher</term>
    <term name="no publisher" form="short">n.p.</term>
    <term name="on">on</term>
    <term name="op. cit.">op. cit.</term>
    <term name="original research">original research</term>
    <term name="page">page</term>
    <term name="page" form="short">p.</term>
    <term name="pages">pages</term>
    <term name="pages" form="short">pp.</term>
    <term name="personal communication">personal communication</term>
    <term name="press">press</term>
    <term name="references">references</term>
    <term name="retrieved">retrieved</term>
    <term name="reviewed by">reviewed by</term>
    <term name="section">section</term>
    <term name="section" form="short">sec.</term>
    <term name="sub verbo">sub verbo</term>
    <term name="sub verbo" form="short">s.v.</term>
    <term name="translator">translator</term>
    <term name="translator" form="short">trans.</term>
    <term name="translators">translators</term>
    <term name="translators" form="short">trans.</term>
    <term name="volume">volume</term>
    <term name="volume" form="short">vol.</term>
    <term name="volumes">volumes</term>
    <term name="volumes" form="short">vols.</term>
    <term name="website">website</term>
  </terms>
</locale>`;

export class CitationFormatter {
  private sys: CSL.ISys;
  private engine: CSL.Engine | null = null;
  private style: string;

  constructor(style: string = 'apa') {
    this.style = style;
    this.sys = {
      retrieveLocale: (lang: string) => {
        if (lang === 'en-US') {
          return enUSLocale;
        }
        return ''; // Handle other locales if needed
      },
      retrieveItem: (id: string) => {
        // This method is used by citeproc to retrieve citation data by ID.
        // For now, we'll return a dummy item. In a real scenario, this would
        // fetch from the CitationManager.
        const citation = this.citationsMap.get(id);
        if (citation) {
          return this.convertCitationToCslJson(citation);
        }
        return null;
      },
    };
    this.loadEngine(this.style);
  }

  private citationsMap: Map<string, Citation> = new Map();

  private loadEngine(styleName: string): void {
    const styleXml = cslStyles[styleName];
    if (!styleXml) {
      console.warn(`CSL style "${styleName}" not found. Using APA as fallback.`);
      this.style = 'apa';
      this.engine = new CSL.Engine(this.sys, cslStyles['apa']);
    } else {
      this.engine = new CSL.Engine(this.sys, styleXml);
    }
    // The updateLocale method either doesn't exist or requires parameters
    // Instead, we'll rely on the locale being set during engine initialization
    // through the retrieveLocale method in the sys object
  }

  setStyle(style: string): void {
    this.style = style;
    this.loadEngine(style);
  }

  // Converts our internal Citation format to CSL-JSON format
  private convertCitationToCslJson(citation: Citation): CSL.Item {
    const cslItem: CSL.Item = {
      id: citation.id,
      type: this.mapCitationTypeToCslType(citation.type),
      title: citation.title,
      issued: { 'date-parts': [[citation.year]] },
      URL: citation.url,
      publisher: citation.publisher,
    };

    if (citation.authors && citation.authors.length > 0) {
      cslItem.author = citation.authors.map((person: Person) => {
        return {
          given: person.firstName,
          family: person.lastName,
        };
      });
    }

    // Add more mappings as needed based on your Citation interface and CSL-JSON spec
    return cslItem;
  }

  private mapCitationTypeToCslType(type: Citation['type']): CSL.Item['type'] {
    switch (type) {
      case 'article':
        return 'article-journal';
      case 'book':
        return 'book';
      case 'website':
        return 'webpage';
      default:
        return 'article'; // Default CSL type
    }
  }

  formatCitation(citation: Citation): string {
    if (!this.engine) {
      return 'Error: Citation engine not loaded.';
    }

    // Update the internal map for retrieveItem to find the citation
    this.citationsMap.set(citation.id, citation);

    // Register the item with the engine
    this.engine.updateItems([citation.id]);

    // Generate bibliography for the single item
    const bibliography = this.engine.makeBibliography();
    // The makeBibliography method returns an array: [metadata, bibliography_html_string]
    // We are interested in the HTML string.
    const result = bibliography[1];
    if (result && result.length > 0) {
      // The result is an array of HTML strings, one for each formatted item.
      // Since we are formatting a single item, we take the first one.
      return result[0];
    }
    return 'Could not format citation.';
  }

  formatBibliography(citations: Citation[]): string[] {
    if (!this.engine) {
      return ['Error: Citation engine not loaded.'];
    }

    // Update the internal map for retrieveItem to find the citations
    citations.forEach(c => this.citationsMap.set(c.id, c));

    // Register all items with the engine
    this.engine.updateItems(citations.map(c => c.id));

    // Generate bibliography
    const bibliography = this.engine.makeBibliography();
    // The makeBibliography method returns an array: [metadata, bibliography_html_string_array]
    // We are interested in the array of HTML strings.
    const result = bibliography[1];
    if (result && result.length > 0) {
      return result;
    }
    return ['Could not format bibliography.'];
  }
}