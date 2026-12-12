// Skills found in opportunity emails and CVs, with one free resource for each gap.
export const SKILLS = [
  {
    name: 'Python',
    pattern: /\bpython\b/i,
    resource: { name: 'The Python Tutorial', url: 'https://docs.python.org/3/tutorial/' },
  },
  {
    name: 'SQL',
    pattern: /\b(sql|mysql|postgres(ql)?)\b/i,
    resource: { name: 'SQLBolt interactive lessons', url: 'https://sqlbolt.com/' },
  },
  {
    name: 'Excel',
    pattern: /\b(ms |microsoft )?excel\b(?!\s+(in|at)\b)/i,
    resource: { name: 'LearnFree Excel Foundations', url: 'https://www.learnfree.org/series/excel-foundations' },
  },
  {
    name: 'Power BI',
    pattern: /\bpower ?bi\b/i,
    resource: { name: 'Microsoft Learn Power BI', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi' },
  },
  {
    name: 'Tableau',
    pattern: /\btableau\b/i,
    resource: { name: 'Tableau free training videos', url: 'https://www.tableau.com/learn/training' },
  },
  {
    name: 'Statistics',
    pattern: /\bstatistic(s|al)\b/i,
    resource: { name: 'OpenStax Introductory Statistics', url: 'https://openstax.org/books/introductory-statistics-2e/pages/1-introduction' },
  },
  {
    name: 'Data Analysis',
    pattern: /\bdata analy(sis|tics)\b|\bpandas\b/i,
    resource: { name: 'pandas getting started tutorials', url: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html' },
  },
  {
    name: 'Data Visualization',
    pattern: /\bdata visuali[sz]ation\b|\bdashboards?\b/i,
    resource: { name: 'From Data to Viz', url: 'https://www.data-to-viz.com/' },
  },
  {
    name: 'Machine Learning',
    pattern: /\bmachine learning\b|\bml\b/i,
    resource: { name: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' },
  },
  {
    name: 'Deep Learning',
    pattern: /\bdeep learning\b|\bneural networks?\b|\b(pytorch|tensorflow|keras)\b/i,
    resource: { name: 'fast.ai Practical Deep Learning', url: 'https://course.fast.ai/' },
  },
  {
    name: 'NLP',
    pattern: /\bnlp\b|\bnatural language processing\b|\b(llms?|large language models?)\b/i,
    resource: { name: 'Hugging Face NLP and LLM course', url: 'https://huggingface.co/learn/llm-course/chapter1/2' },
  },
  {
    name: 'Computer Vision',
    pattern: /\bcomputer vision\b|\bimage processing\b/i,
    resource: { name: 'Stanford CS231n course notes', url: 'https://cs231n.github.io/' },
  },
  {
    name: 'JavaScript',
    pattern: /\bjavascript\b|\btypescript\b/i,
    resource: { name: 'The Modern JavaScript Tutorial', url: 'https://javascript.info/' },
  },
  {
    name: 'React',
    pattern: /\breact(\.?js)?\b(?!\s+to\b)/i,
    resource: { name: 'Learn React', url: 'https://react.dev/learn' },
  },
  {
    name: 'Node.js',
    pattern: /\bnode\.?js\b|\bexpress\.?js\b/i,
    resource: { name: 'Node.js Learn', url: 'https://nodejs.org/learn' },
  },
  {
    name: 'HTML and CSS',
    pattern: /\bhtml5?\b|\bcss3?\b/i,
    resource: { name: 'MDN Learn Web Development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
  },
  {
    name: 'Java',
    pattern: /\bjava\b(?!\s*script)/i,
    resource: { name: 'Learn Java', url: 'https://dev.java/learn/' },
  },
  {
    name: 'C++',
    pattern: /\bc\+\+/i,
    resource: { name: 'Learn C++', url: 'https://www.learncpp.com/' },
  },
  {
    name: 'Git',
    pattern: /\bgit(hub|lab)?\b/i,
    resource: { name: 'Pro Git', url: 'https://git-scm.com/book/en/v2' },
  },
  {
    name: 'Docker',
    pattern: /\bdocker\b|\bkubernetes\b/i,
    resource: { name: 'Get started with Docker containers', url: 'https://docs.docker.com/learn/paths/get-started-with-docker-containers/' },
  },
  {
    name: 'Cloud',
    pattern: /\b(aws|azure|gcp|google cloud|cloud computing)\b/i,
    resource: { name: 'AWS Introduction to Cloud Computing', url: 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/what-is-cloud-computing.html' },
  },
  {
    name: 'Linux',
    pattern: /\blinux\b|\bbash\b/i,
    resource: { name: 'Linux Journey', url: 'https://labex.io/linuxjourney' },
  },
  {
    name: 'UI Design',
    pattern: /\bfigma\b|\bui\s*\/\s*ux\b|\bux design\b/i,
    resource: { name: 'Figma Design for Beginners', url: 'https://help.figma.com/hc/en-us/articles/30848209492887-Course-overview-Figma-Design-for-beginners-2025' },
  },
  {
    name: 'Technical Writing',
    pattern: /\btechnical writ(ing|er)\b|\b(api |software )?documentation\b/i,
    resource: { name: 'Google Technical Writing Courses', url: 'https://developers.google.com/tech-writing' },
  },
  {
    name: 'Research Writing',
    pattern: /\bresearch (writing|papers?|proposal|experience)\b|\bacademic writing\b/i,
    resource: { name: 'UNC Writing Center Tips and Tools', url: 'https://writingcenter.unc.edu/tips-and-tools/' },
  },
  {
    name: 'Communication',
    pattern: /\bcommunication skills\b/i,
    resource: { name: 'OpenLearn Effective Communication', url: 'https://www.open.edu/openlearn/money-business/effective-communication-the-workplace' },
  },
  {
    name: 'Teamwork',
    pattern: /\bteam ?work\b|\bteam player\b/i,
    resource: { name: 'OpenLearn Working in Teams', url: 'https://www.open.edu/openlearn/money-business/working-teams/content-section-overview' },
  },
]

export const skillsIn = text => SKILLS.filter(skill => skill.pattern.test(text)).map(skill => skill.name)
