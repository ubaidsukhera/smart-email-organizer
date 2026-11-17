// fake data for the prototype: every organisation here is made up
export const TODAY = new Date('2026-11-08');

export const USER = { name: 'Zara Ahmed', email: 'zara.ahmed@gmail.com' };
export const CV_SKILLS = ['Python', 'SQL', 'Statistics', 'Tableau', 'Git', 'Machine Learning', 'Communication'];

export const OPPS = [
  { id: 1, type: 'internship', title: 'Data Analyst Intern', org: 'Kohsar Analytics', received: '2026-11-02', deadline: '2026-11-12', skills: ['Python', 'SQL', 'Power BI', 'Excel'], snippet: 'We are looking for a data analyst intern for our winter cohort. You will clean sales data, build Power BI dashboards and present findings to the team. Applications close 12 November.' },
  { id: 2, type: 'scholarship', title: 'Merit Scholarship for Women in Computing', org: 'Seher Education Trust', received: '2026-10-28', deadline: '2026-11-14', skills: ['Research Writing', 'Communication'], snippet: 'The Seher Merit Scholarship covers full tuition for one academic year. Submit a 500-word statement and your transcript before 14 November.' },
  { id: 3, type: 'event', title: 'Data Science Hackathon 2026', org: 'Margalla Tech Society', received: '2026-10-30', deadline: '2026-11-11', skills: ['Python', 'Machine Learning', 'Teamwork'], snippet: 'A 24-hour hackathon on public health data. Teams of three, prizes for the top five. Register by 11 November.' },
  { id: 4, type: 'job', title: 'Junior Data Engineer', org: 'Indus Data Works', received: '2026-10-25', deadline: '2026-11-30', skills: ['SQL', 'Python', 'Docker', 'Git', 'Cloud'], snippet: 'Full-time role for fresh graduates. You will build data pipelines and keep our warehouse tidy. Hybrid, three days a week in the Lahore office.' },
  { id: 5, type: 'internship', title: 'Machine Learning Research Intern', org: 'Karakoram AI Lab', received: '2026-10-21', deadline: '2026-11-20', skills: ['Python', 'Machine Learning', 'NLP', 'Research Writing'], snippet: 'Join our summer research programme on Urdu language models. Remote, 10 weeks, stipend provided. Send a CV and a short research interest note.' },
  { id: 6, type: 'event', title: 'Resume Clinic with Industry Mentors', org: 'Campus Career Office', received: '2026-11-05', deadline: '2026-11-10', skills: ['Communication'], snippet: 'Bring a printed CV and get 15 minutes of feedback from a mentor. Seats are limited, register through the form by 10 November.' },
  { id: 7, type: 'internship', title: 'Business Intelligence Intern', org: 'Ravi Fintech', received: '2026-10-12', deadline: '2026-12-05', skills: ['SQL', 'Power BI', 'Excel', 'Statistics'], snippet: 'Our BI team needs an intern to automate weekly reports and build dashboards for the lending team. Eight weeks, paid.' },
  { id: 8, type: 'job', title: 'Associate Software Engineer', org: 'Potohar Systems', received: '2026-10-08', deadline: '2026-11-25', skills: ['JavaScript', 'React', 'Git', 'SQL'], snippet: 'We are hiring associate engineers for our web team. Strong JavaScript basics needed, React is a plus.' },
  { id: 9, type: 'scholarship', title: 'Summer Exchange Programme', org: 'Chenab Scholars Fund', received: '2026-09-29', deadline: '2026-12-15', skills: ['Research Writing', 'Communication'], snippet: 'A six-week funded summer exchange for second and third year students. Covers travel and accommodation.' },
  { id: 10, type: 'event', title: 'Workshop: Dashboards that Tell a Story', org: 'Lahore Design Collective', received: '2026-10-18', deadline: '2026-11-16', skills: ['Tableau', 'Data Visualization'], snippet: 'A two-hour online workshop on designing dashboards people actually read. Free for students.' },
  { id: 11, type: 'internship', title: 'Product Analytics Intern', org: 'Saffron Health', received: '2026-09-22', deadline: '2026-11-18', skills: ['SQL', 'Python', 'Statistics', 'Excel'], snippet: 'Help our product team understand how patients use the Saffron app. You will run A/B test analyses and write short reports.' },
  { id: 12, type: 'job', title: 'Data Analyst (Graduate Programme)', org: 'Kohsar Analytics', received: '2026-09-15', deadline: '2026-12-01', skills: ['SQL', 'Power BI', 'Python', 'Communication'], snippet: 'Our graduate programme takes 12 analysts each year. Two rotations, mentoring and a permanent role at the end.' },
  { id: 13, type: 'internship', title: 'Cloud Engineering Intern', org: 'Karakoram Cloud', received: '2026-09-10', deadline: '2026-11-28', skills: ['Cloud', 'Docker', 'Python', 'Git'], snippet: 'Work with our platform team on deployment tooling. Remote with one week on site in Islamabad.' },
  { id: 14, type: 'other', title: 'Department newsletter: November', org: 'Campus Career Office', received: '2026-11-01', deadline: '', skills: [], snippet: 'This month: alumni talks, the library schedule and reminders about exam registration.' },
  { id: 15, type: 'event', title: 'Talk: Getting into Research as an Undergrad', org: 'Margalla Tech Society', received: '2026-09-02', deadline: '2026-11-19', skills: ['Research Writing'], snippet: 'Three faculty members on finding a supervisor, writing a first paper and applying to research programmes.' },
  { id: 16, type: 'internship', title: 'NLP Intern (Urdu Speech)', org: 'Karakoram AI Lab', received: '2026-08-26', deadline: '2026-12-10', skills: ['Python', 'NLP', 'Machine Learning', 'Statistics'], snippet: 'Work on speech recognition for Urdu. Experience with Python and any deep learning framework expected.' },
  { id: 17, type: 'job', title: 'Junior Data Scientist', org: 'Ravi Fintech', received: '2026-08-14', deadline: '2026-11-22', skills: ['Python', 'Machine Learning', 'SQL', 'Statistics', 'Cloud'], snippet: 'Build credit risk models with our data science team. Open to fresh graduates with strong statistics.' },
  { id: 18, type: 'scholarship', title: 'Need-based Grant for STEM Students', org: 'Seher Education Trust', received: '2026-08-05', deadline: '2026-11-13', skills: ['Communication'], snippet: 'Grants of up to half tuition for students in STEM programmes. Apply with a short form and one reference.' },
  { id: 19, type: 'internship', title: 'Frontend Developer Intern', org: 'Potohar Systems', received: '2026-07-28', deadline: '2026-11-26', skills: ['JavaScript', 'React', 'Git'], snippet: 'Build interfaces for our logistics dashboard. Three months, paid, with a chance of a full-time offer.' },
  { id: 20, type: 'other', title: 'Your society membership card is ready', org: 'Margalla Tech Society', received: '2026-07-20', deadline: '', skills: [], snippet: 'Pick up your card from the society desk during office hours.' },
  { id: 21, type: 'event', title: 'Kaggle Study Circle: Tabular Data', org: 'Indus Data Works', received: '2026-07-11', deadline: '2026-11-21', skills: ['Python', 'Machine Learning', 'Statistics'], snippet: 'Weekly online study circle working through a tabular competition together. All levels welcome.' },
  { id: 22, type: 'internship', title: 'Research Assistant, Climate Data', org: 'Potohar Climate Group', received: '2026-06-24', deadline: '2026-12-20', skills: ['Python', 'Statistics', 'Data Visualization', 'Research Writing'], snippet: 'Assist with an urban heat study across Rawalpindi and Islamabad. Part time, flexible hours.' },
  { id: 23, type: 'job', title: 'Reporting Analyst', org: 'Saffron Health', received: '2026-06-15', deadline: '2026-11-29', skills: ['Excel', 'Power BI', 'SQL'], snippet: 'Own the monthly reporting pack for our clinics. Strong Excel and Power BI needed.' },
  { id: 24, type: 'scholarship', title: 'Fully Funded Master\'s Fellowship', org: 'Chenab Scholars Fund', received: '2026-06-03', deadline: '2026-12-31', skills: ['Research Writing', 'Statistics'], snippet: 'Fellowship for final year students planning a master\'s in data science or AI. Covers tuition and living costs.' }
];

// one free place to start for each skill (real public resources)
export const LEARN = {
  'Power BI': ['Microsoft Learn: Power BI', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi'],
  'Excel': ['Microsoft Excel training', 'https://support.microsoft.com/en-us/excel'],
  'Docker': ['Docker: Get started', 'https://docs.docker.com/get-started/'],
  'Cloud': ['Google Cloud Skills Boost', 'https://cloud.google.com/learn/training'],
  'React': ['react.dev: Learn React', 'https://react.dev/learn'],
  'JavaScript': ['MDN: Learn web development', 'https://developer.mozilla.org/en-US/docs/Learn'],
  'NLP': ['Hugging Face NLP course', 'https://huggingface.co/learn/nlp-course'],
  'Research Writing': ['Stanford: Writing in the Sciences', 'https://www.coursera.org/learn/sciwrite'],
  'Data Visualization': ['Tableau free training videos', 'https://www.tableau.com/learn/training'],
  'Machine Learning': ['Google ML Crash Course', 'https://developers.google.com/machine-learning/crash-course'],
  'Statistics': ['Khan Academy: Statistics', 'https://www.khanacademy.org/math/statistics-probability'],
  'SQL': ['SQLBolt', 'https://sqlbolt.com/'],
  'Python': ['The Python tutorial', 'https://docs.python.org/3/tutorial/']
};
