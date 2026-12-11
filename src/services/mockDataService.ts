import { AnnotationEntry } from '../types/annotation.types';

/**
 * Sample input data templates for generating mock annotation entries
 */
const INPUT_TEMPLATES = [
  'Explain the concept of {topic} in simple terms',
  'What are the main differences between {concept1} and {concept2}?',
  'Write a short paragraph about {topic}',
  'Summarize the key points of {topic}',
  'How does {concept} work in practice?',
  'What are the best practices for {topic}?',
  'Compare and contrast {concept1} and {concept2}',
  'Provide examples of {topic} in real-world scenarios',
];

const TOPICS = [
  'machine learning', 'data science', 'web development', 'cloud computing',
  'cybersecurity', 'blockchain', 'artificial intelligence', 'microservices',
  'containerization', 'DevOps practices', 'API design', 'database optimization',
  'frontend architecture', 'backend systems', 'system design', 'networking'
];

const CONCEPTS = [
  'REST APIs', 'GraphQL', 'SQL', 'NoSQL', 'Kubernetes', 'Docker',
  'CI/CD', 'Agile methodology', 'Test-driven development', 'Code review',
  'Monitoring', 'Logging', 'Security', 'Performance optimization'
];

/**
 * Sample response templates for generating mock LLM responses
 */
const RESPONSE_TEMPLATES = [
  `{topic} is a fundamental concept in modern technology. It involves {concept1} and {concept2} working together to achieve efficient outcomes. Many organizations have adopted this approach to improve their processes and deliver better results.`,

  `The main differences between {concept1} and {concept2} lie in their architecture and use cases. While {concept1} focuses on scalability, {concept2} emphasizes flexibility. Both have their strengths and are chosen based on specific requirements.`,

  `When considering {topic}, it's important to understand several key aspects: first, the underlying principles; second, practical implementation; and third, common challenges. Organizations that master these elements typically see significant improvements.`,

  `{topic} represents a significant advancement in technology. By leveraging {concept1} and {concept2}, developers can create robust solutions that scale effectively. The ecosystem around this technology continues to evolve rapidly.`,

  `Understanding {topic} requires familiarity with {concept1}. The process involves several steps: initialization, configuration, deployment, and maintenance. Each step requires careful consideration of best practices and potential pitfalls.`,
];

/**
 * Generates a random item from an array
 */
function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Replaces placeholders in templates with actual content
 */
function fillTemplate(template: string, replacements: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(replacements)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}

/**
 * Generates a random mock annotation entry
 */
function generateMockEntry(id: number): AnnotationEntry {
  const topic = randomChoice(TOPICS);
  const concept1 = randomChoice(CONCEPTS);
  const concept2 = randomChoice(CONCEPTS);

  const inputTemplate = randomChoice(INPUT_TEMPLATES);
  const inputData = fillTemplate(inputTemplate, {
    topic,
    concept1,
    concept2,
    concept: concept1
  });

  const responseTemplate = randomChoice(RESPONSE_TEMPLATES);
  const response = fillTemplate(responseTemplate, { topic, concept1, concept2 });

  // Randomly assign status (70% pending, 20% completed, 10% deleted)
  const statusRoll = Math.random();
  let status: AnnotationEntry['status'] = 'pending';
  if (statusRoll > 0.9) {
    status = 'deleted';
  } else if (statusRoll > 0.7) {
    status = 'completed';
  }

  // Randomly mark as critical (10% chance)
  const isCritical = Math.random() < 0.1;

  return {
    id: `annotation-${id}`,
    input_data: inputData,
    response: response,
    edited_response: status === 'completed' ? `${response} [EDITED: Minor improvements made for clarity and accuracy.]` : '',
    status,
    last_modified: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000), // Random time within last week
    is_critical: isCritical,
  };
}

/**
 * Generates a specified number of mock annotation entries
 * @param count - Number of entries to generate (default: 1000)
 * @returns Array of mock annotation entries
 */
export function generateMockAnnotations(count: number = 1000): AnnotationEntry[] {
  console.log(`Generating ${count} mock annotation entries...`);

  const entries: AnnotationEntry[] = [];
  for (let i = 1; i <= count; i++) {
    entries.push(generateMockEntry(i));
  }

  console.log(`Generated ${entries.length} mock entries`);
  return entries;
}

/**
 * Generates a smaller set of sample entries for testing
 * Useful for quick development and testing without large datasets
 */
export function generateSampleAnnotations(): AnnotationEntry[] {
  return generateMockAnnotations(50);
}

/**
 * Creates mock entries with specific characteristics for testing
 * @param options - Configuration for the test data
 */
export function generateTestAnnotations(options: {
  total?: number;
  pending?: number;
  completed?: number;
  deleted?: number;
  critical?: number;
}): AnnotationEntry[] {
  const {
    pending = 70,
    completed = 20,
    deleted = 10,
    critical = 10
  } = options;

  const entries: AnnotationEntry[] = [];
  let idCounter = 1;

  // Generate pending entries
  for (let i = 0; i < pending; i++) {
    const entry = generateMockEntry(idCounter++);
    entry.status = 'pending';
    entry.is_critical = i < critical;
    entries.push(entry);
  }

  // Generate completed entries
  for (let i = 0; i < completed; i++) {
    const entry = generateMockEntry(idCounter++);
    entry.status = 'completed';
    entry.is_critical = i < Math.floor(critical / 2);
    entries.push(entry);
  }

  // Generate deleted entries
  for (let i = 0; i < deleted; i++) {
    const entry = generateMockEntry(idCounter++);
    entry.status = 'deleted';
    entry.is_critical = i < Math.floor(critical / 3);
    entries.push(entry);
  }

  // Shuffle entries to mix them up
  return entries.sort(() => Math.random() - 0.5);
}

/**
 * Default export for easy importing
 */
export default {
  generateMockAnnotations,
  generateSampleAnnotations,
  generateTestAnnotations,
};
