import { v4 as uuidv4 } from 'uuid';
import {
  Template,
  TemplateType
} from '../types';

/**
 * Default Templates
 * 
 * This class provides default templates for different types of research documents.
 */
export class DefaultTemplates {
  /**
   * Get default templates
   */
  public static getDefaultTemplates(): Template[] {
    return [
      this.getLiteratureReviewTemplate(),
      this.getMethodsTemplate(),
      this.getResultsTemplate(),
      this.getAbstractTemplate(),
      this.getFullPaperTemplate()
    ];
  }
  
  /**
   * Get literature review template
   */
  private static getLiteratureReviewTemplate(): Template {
    return {
      id: uuidv4(),
      name: 'Literature Review',
      type: TemplateType.LITERATURE_REVIEW,
      description: 'A comprehensive review of the literature on a specific topic.',
      sections: [
        {
          id: uuidv4(),
          title: 'Introduction',
          description: 'Introduce the topic and provide context for the literature review.',
          required: true,
          placeholder: 'Introduce the topic and explain why it is important. Define the scope of the literature review and the research questions it aims to address.'
        },
        {
          id: uuidv4(),
          title: 'Methodology',
          description: 'Describe the methodology used to search for and select literature.',
          required: true,
          placeholder: 'Describe the search strategy, including databases searched, search terms used, and inclusion/exclusion criteria. Explain how the literature was evaluated and synthesized.'
        },
        {
          id: uuidv4(),
          title: 'Literature Synthesis',
          description: 'Synthesize the literature by themes or topics.',
          required: true,
          placeholder: 'Organize the literature by themes, topics, or chronologically. Summarize the key findings and arguments from the literature. Compare and contrast different perspectives and findings.',
          subsections: [
            {
              id: uuidv4(),
              title: 'Theme 1',
              description: 'First major theme or topic.',
              required: true,
              placeholder: 'Discuss the first major theme or topic identified in the literature. Summarize the key findings and arguments related to this theme.'
            },
            {
              id: uuidv4(),
              title: 'Theme 2',
              description: 'Second major theme or topic.',
              required: true,
              placeholder: 'Discuss the second major theme or topic identified in the literature. Summarize the key findings and arguments related to this theme.'
            },
            {
              id: uuidv4(),
              title: 'Theme 3',
              description: 'Third major theme or topic.',
              required: false,
              placeholder: 'Discuss the third major theme or topic identified in the literature. Summarize the key findings and arguments related to this theme.'
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Gaps in the Literature',
          description: 'Identify gaps in the literature and areas for future research.',
          required: true,
          placeholder: 'Identify gaps in the literature and areas where further research is needed. Explain why these gaps are important and how they could be addressed.'
        },
        {
          id: uuidv4(),
          title: 'Conclusion',
          description: 'Summarize the key findings and implications of the literature review.',
          required: true,
          placeholder: 'Summarize the key findings and implications of the literature review. Discuss the significance of the findings and their implications for theory, practice, and future research.'
        }
      ],
      metadata: {
        author: 'Super Research Writer',
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: ['literature review', 'research', 'academic']
      }
    };
  }
  
  /**
   * Get methods template
   */
  private static getMethodsTemplate(): Template {
    return {
      id: uuidv4(),
      name: 'Methods Section',
      type: TemplateType.METHODS,
      description: 'A detailed description of the research methodology.',
      sections: [
        {
          id: uuidv4(),
          title: 'Research Design',
          description: 'Describe the overall research design.',
          required: true,
          placeholder: 'Describe the overall research design, including the research approach (e.g., qualitative, quantitative, mixed methods) and the specific research design (e.g., experimental, quasi-experimental, correlational, case study).'
        },
        {
          id: uuidv4(),
          title: 'Participants',
          description: 'Describe the participants in the study.',
          required: true,
          placeholder: 'Describe the participants in the study, including the sample size, sampling method, inclusion/exclusion criteria, and demographic characteristics.'
        },
        {
          id: uuidv4(),
          title: 'Materials',
          description: 'Describe the materials used in the study.',
          required: true,
          placeholder: 'Describe the materials used in the study, including instruments, measures, equipment, and software.'
        },
        {
          id: uuidv4(),
          title: 'Procedure',
          description: 'Describe the procedure used to conduct the study.',
          required: true,
          placeholder: 'Describe the procedure used to conduct the study, including the steps taken to collect data, the timeline, and any interventions or manipulations.'
        },
        {
          id: uuidv4(),
          title: 'Data Analysis',
          description: 'Describe the data analysis methods used in the study.',
          required: true,
          placeholder: 'Describe the data analysis methods used in the study, including statistical tests, qualitative analysis techniques, and software used for analysis.'
        },
        {
          id: uuidv4(),
          title: 'Ethical Considerations',
          description: 'Describe the ethical considerations of the study.',
          required: true,
          placeholder: 'Describe the ethical considerations of the study, including informed consent, confidentiality, anonymity, and any potential risks or benefits to participants.'
        }
      ],
      metadata: {
        author: 'Super Research Writer',
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: ['methods', 'methodology', 'research design', 'academic']
      }
    };
  }
  
  /**
   * Get results template
   */
  private static getResultsTemplate(): Template {
    return {
      id: uuidv4(),
      name: 'Results Section',
      type: TemplateType.RESULTS,
      description: 'A detailed presentation of the research results.',
      sections: [
        {
          id: uuidv4(),
          title: 'Overview',
          description: 'Provide an overview of the results.',
          required: true,
          placeholder: 'Provide an overview of the results, including a summary of the main findings and any unexpected or notable results.'
        },
        {
          id: uuidv4(),
          title: 'Descriptive Statistics',
          description: 'Present descriptive statistics for the data.',
          required: true,
          placeholder: 'Present descriptive statistics for the data, including measures of central tendency (e.g., mean, median) and dispersion (e.g., standard deviation, range).'
        },
        {
          id: uuidv4(),
          title: 'Inferential Statistics',
          description: 'Present inferential statistics for the data.',
          required: true,
          placeholder: 'Present inferential statistics for the data, including the results of statistical tests, p-values, effect sizes, and confidence intervals.'
        },
        {
          id: uuidv4(),
          title: 'Tables and Figures',
          description: 'Present tables and figures to illustrate the results.',
          required: false,
          placeholder: 'Present tables and figures to illustrate the results, including captions and legends. Ensure that tables and figures are clear, concise, and properly labeled.'
        },
        {
          id: uuidv4(),
          title: 'Qualitative Results',
          description: 'Present qualitative results, if applicable.',
          required: false,
          placeholder: 'Present qualitative results, including themes, categories, and illustrative quotes. Explain how the qualitative data was analyzed and how the themes were identified.'
        },
        {
          id: uuidv4(),
          title: 'Summary',
          description: 'Summarize the key results.',
          required: true,
          placeholder: 'Summarize the key results, highlighting the most important findings and their significance. Do not interpret the results or discuss their implications (save that for the Discussion section).'
        }
      ],
      metadata: {
        author: 'Super Research Writer',
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: ['results', 'findings', 'statistics', 'academic']
      }
    };
  }
  
  /**
   * Get abstract template
   */
  private static getAbstractTemplate(): Template {
    return {
      id: uuidv4(),
      name: 'Abstract',
      type: TemplateType.ABSTRACT,
      description: 'A concise summary of the research paper.',
      sections: [
        {
          id: uuidv4(),
          title: 'Background',
          description: 'Provide background information and context for the research.',
          required: true,
          placeholder: 'Provide background information and context for the research, including the research problem and its significance.',
          wordCountMin: 25,
          wordCountMax: 50
        },
        {
          id: uuidv4(),
          title: 'Objectives',
          description: 'State the research objectives or questions.',
          required: true,
          placeholder: 'State the research objectives or questions that the study aims to address.',
          wordCountMin: 25,
          wordCountMax: 50
        },
        {
          id: uuidv4(),
          title: 'Methods',
          description: 'Describe the research methodology.',
          required: true,
          placeholder: 'Describe the research methodology, including the research design, participants, materials, and procedure.',
          wordCountMin: 50,
          wordCountMax: 100
        },
        {
          id: uuidv4(),
          title: 'Results',
          description: 'Summarize the key results.',
          required: true,
          placeholder: 'Summarize the key results, highlighting the most important findings and their significance.',
          wordCountMin: 50,
          wordCountMax: 100
        },
        {
          id: uuidv4(),
          title: 'Conclusion',
          description: 'State the main conclusions and implications.',
          required: true,
          placeholder: 'State the main conclusions and implications of the research, including the significance of the findings and their implications for theory, practice, and future research.',
          wordCountMin: 25,
          wordCountMax: 50
        }
      ],
      metadata: {
        author: 'Super Research Writer',
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: ['abstract', 'summary', 'academic']
      }
    };
  }
  
  /**
   * Get full paper template
   */
  private static getFullPaperTemplate(): Template {
    return {
      id: uuidv4(),
      name: 'Full Research Paper',
      type: TemplateType.FULL_PAPER,
      description: 'A complete research paper with all sections.',
      sections: [
        {
          id: uuidv4(),
          title: 'Title',
          description: 'The title of the research paper.',
          required: true,
          placeholder: 'Enter a concise and descriptive title for your research paper.'
        },
        {
          id: uuidv4(),
          title: 'Abstract',
          description: 'A concise summary of the research paper.',
          required: true,
          placeholder: 'Provide a concise summary of the research paper, including the background, objectives, methods, results, and conclusion.',
          wordCountMin: 150,
          wordCountMax: 250
        },
        {
          id: uuidv4(),
          title: 'Keywords',
          description: 'Keywords related to the research paper.',
          required: true,
          placeholder: 'List 5-7 keywords related to the research paper, separated by commas.'
        },
        {
          id: uuidv4(),
          title: 'Introduction',
          description: 'Introduce the research topic and provide context.',
          required: true,
          placeholder: 'Introduce the research topic and provide context. Explain the research problem, its significance, and the research objectives or questions.',
          subsections: [
            {
              id: uuidv4(),
              title: 'Background',
              description: 'Provide background information and context for the research.',
              required: true,
              placeholder: 'Provide background information and context for the research, including the research problem and its significance.'
            },
            {
              id: uuidv4(),
              title: 'Literature Review',
              description: 'Review the relevant literature on the research topic.',
              required: true,
              placeholder: 'Review the relevant literature on the research topic, highlighting key findings, theories, and gaps in the literature.'
            },
            {
              id: uuidv4(),
              title: 'Research Objectives',
              description: 'State the research objectives or questions.',
              required: true,
              placeholder: 'State the research objectives or questions that the study aims to address.'
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Methods',
          description: 'Describe the research methodology.',
          required: true,
          placeholder: 'Describe the research methodology, including the research design, participants, materials, procedure, and data analysis methods.',
          subsections: [
            {
              id: uuidv4(),
              title: 'Research Design',
              description: 'Describe the overall research design.',
              required: true,
              placeholder: 'Describe the overall research design, including the research approach and the specific research design.'
            },
            {
              id: uuidv4(),
              title: 'Participants',
              description: 'Describe the participants in the study.',
              required: true,
              placeholder: 'Describe the participants in the study, including the sample size, sampling method, inclusion/exclusion criteria, and demographic characteristics.'
            },
            {
              id: uuidv4(),
              title: 'Materials',
              description: 'Describe the materials used in the study.',
              required: true,
              placeholder: 'Describe the materials used in the study, including instruments, measures, equipment, and software.'
            },
            {
              id: uuidv4(),
              title: 'Procedure',
              description: 'Describe the procedure used to conduct the study.',
              required: true,
              placeholder: 'Describe the procedure used to conduct the study, including the steps taken to collect data, the timeline, and any interventions or manipulations.'
            },
            {
              id: uuidv4(),
              title: 'Data Analysis',
              description: 'Describe the data analysis methods used in the study.',
              required: true,
              placeholder: 'Describe the data analysis methods used in the study, including statistical tests, qualitative analysis techniques, and software used for analysis.'
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Results',
          description: 'Present the research results.',
          required: true,
          placeholder: 'Present the research results, including descriptive and inferential statistics, tables and figures, and qualitative results if applicable.',
          subsections: [
            {
              id: uuidv4(),
              title: 'Descriptive Statistics',
              description: 'Present descriptive statistics for the data.',
              required: true,
              placeholder: 'Present descriptive statistics for the data, including measures of central tendency and dispersion.'
            },
            {
              id: uuidv4(),
              title: 'Inferential Statistics',
              description: 'Present inferential statistics for the data.',
              required: true,
              placeholder: 'Present inferential statistics for the data, including the results of statistical tests, p-values, effect sizes, and confidence intervals.'
            },
            {
              id: uuidv4(),
              title: 'Tables and Figures',
              description: 'Present tables and figures to illustrate the results.',
              required: false,
              placeholder: 'Present tables and figures to illustrate the results, including captions and legends.'
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Discussion',
          description: 'Interpret and discuss the research results.',
          required: true,
          placeholder: 'Interpret and discuss the research results, including their significance, implications, limitations, and directions for future research.',
          subsections: [
            {
              id: uuidv4(),
              title: 'Interpretation of Results',
              description: 'Interpret the research results.',
              required: true,
              placeholder: 'Interpret the research results, explaining what they mean and how they relate to the research objectives or questions.'
            },
            {
              id: uuidv4(),
              title: 'Comparison with Previous Research',
              description: 'Compare the results with previous research.',
              required: true,
              placeholder: 'Compare the results with previous research, highlighting similarities, differences, and new insights.'
            },
            {
              id: uuidv4(),
              title: 'Implications',
              description: 'Discuss the implications of the results.',
              required: true,
              placeholder: 'Discuss the implications of the results for theory, practice, and future research.'
            },
            {
              id: uuidv4(),
              title: 'Limitations',
              description: 'Discuss the limitations of the study.',
              required: true,
              placeholder: 'Discuss the limitations of the study, including methodological limitations, sample limitations, and other factors that may have affected the results.'
            },
            {
              id: uuidv4(),
              title: 'Future Research',
              description: 'Suggest directions for future research.',
              required: true,
              placeholder: 'Suggest directions for future research, including specific research questions or hypotheses that could be addressed in future studies.'
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Conclusion',
          description: 'Summarize the key findings and implications of the research.',
          required: true,
          placeholder: 'Summarize the key findings and implications of the research, highlighting the most important contributions of the study.'
        },
        {
          id: uuidv4(),
          title: 'References',
          description: 'List the references cited in the paper.',
          required: true,
          placeholder: 'List the references cited in the paper, formatted according to the appropriate citation style (e.g., APA, MLA, Chicago).',
          citationsRequired: true
        },
        {
          id: uuidv4(),
          title: 'Appendices',
          description: 'Include any appendices, such as supplementary materials or data.',
          required: false,
          placeholder: 'Include any appendices, such as supplementary materials or data that are too detailed or lengthy to include in the main text.'
        }
      ],
      metadata: {
        author: 'Super Research Writer',
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: ['research paper', 'academic', 'full paper']
      }
    };
  }
}