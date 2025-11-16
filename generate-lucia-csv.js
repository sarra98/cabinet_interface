const fs = require('fs');

// Dataset information about Lucia de Brouckère
const dataset = {
  personalInfo: {
    fullName: "Lucia Florence Charlotte de Brouckère",
    birthDate: "1904-07-04",
    birthPlace: "Brussels, Belgium",
    deathDate: "1982-09-16",
    deathPlace: "Brussels, Belgium",
    nationality: "Belgian",
    field: "Physical Chemistry, Thermodynamics",
    institutions: "Université Libre de Bruxelles (ULB)"
  },
  
  education: [
    { year: 1914, event: "Started studies at Athénée Royal d'Ixelles", category: "Education" },
    { year: 1922, event: "Graduated with distinction in Greek-Latin", category: "Education" },
    { year: 1926, event: "Obtained degree in Physical Sciences and Chemistry from ULB", category: "Education" },
    { year: 1927, event: "Awarded Prix Stas for her thesis", category: "Education" },
    { year: 1929, event: "Completed doctorate in Physical Sciences", category: "Education" }
  ],
  
  careerMilestones: [
    { year: 1926, event: "Began research at ULB Chemistry Institute", category: "Career" },
    { year: 1930, event: "First woman to teach in Belgian Faculty of Sciences (temporary)", category: "Career" },
    { year: 1932, event: "Continued teaching at Faculty of Sciences", category: "Career" },
    { year: 1937, event: "Became first Belgian woman lecturer (chargée de cours)", category: "Career" },
    { year: 1941, event: "Promoted to extraordinary professor", category: "Career" },
    { year: 1945, event: "First woman full professor in Belgian Faculty of Sciences", category: "Career" },
    { year: 1951, event: "Appointed to chair of General and Physical Chemistry", category: "Career" },
    { year: 1953, event: "Awarded Prix Wetrems by Royal Academy of Belgium", category: "Career" },
    { year: 1960, event: "First woman Dean of Sciences at ULB", category: "Career" },
    { year: 1962, event: "Completed term as Dean", category: "Career" },
    { year: 1969, event: "Retired from ULB", category: "Career" },
    { year: 1969, event: "Named Professor Emeritus", category: "Career" },
    { year: 1974, event: "Continued research and mentoring after retirement", category: "Career" },
    { year: 1982, event: "Passed away in Brussels", category: "Career" }
  ],
  
  researchAreas: [
    { area: "Physical Chemistry", description: "Primary field of research and teaching" },
    { area: "Thermodynamics", description: "Specialized in thermodynamic studies" },
    { area: "Chemical Kinetics", description: "Research on reaction rates and mechanisms" },
    { area: "Electrochemistry", description: "Studies in electrochemical processes" },
    { area: "Molecular Structure", description: "Investigation of molecular properties" },
    { area: "Chemical Education", description: "Development of chemistry pedagogy" }
  ],
  
  publications: [
    { year: 1927, title: "Thesis on Physical Chemistry (Prix Stas winner)", type: "Thesis" },
    { year: 1929, title: "Doctoral dissertation in Physical Sciences", type: "Dissertation" },
    { year: "1930-1982", title: "Numerous scientific papers on physical chemistry and thermodynamics", type: "Research Papers" }
  ],
  
  activism: [
    { area: "Women's Rights", description: "Active advocate for women in science and education" },
    { area: "Anti-Fascism", description: "Opposed fascist movements in 1930s Belgium" },
    { area: "Academic Freedom", description: "Defended free inquiry and scientific independence" },
    { area: "Student Support", description: "Mentored numerous students, especially women" },
    { area: "University Reform", description: "Worked on modernizing science education" },
    { area: "Professional Equality", description: "Fought for equal opportunities in academia" },
    { area: "Scientific Community", description: "Built networks for women scientists" },
    { area: "Public Education", description: "Promoted science literacy and education" }
  ],
  
  legacy: [
    { item: "Lucia de Brouckère Prize", description: "Annual award by Belgian government for women in STEM" },
    { item: "ULB Building", description: "Campus building named in her honor" },
    { item: "Supercomputer", description: "ULB supercomputer named 'Lucia'" },
    { item: "Role Model", description: "Inspiration for generations of women scientists" },
    { item: "Academic Pioneer", description: "Broke multiple glass ceilings in Belgian academia" },
    { item: "Scientific Contributions", description: "Lasting impact on physical chemistry research" },
    { item: "Educational Reform", description: "Modernized chemistry curriculum at ULB" }
  ],
  
  historicalSignificance: [
    { point: "First woman to teach in Belgian Faculty of Sciences (1930-1932)" },
    { point: "First Belgian woman university lecturer (1937)" },
    { point: "First woman full professor in Belgian Faculty of Sciences (1945)" },
    { point: "First woman Dean of Sciences at ULB (1960-1962)" },
    { point: "Pioneer for women's access to higher education in Belgium" },
    { point: "Active during critical period (WWI, WWII, post-war reconstruction)" },
    { point: "Challenged gender barriers in male-dominated scientific field" },
    { point: "Contributed to Belgium's scientific reputation internationally" },
    { point: "Mentored and inspired future generations of scientists" },
    { point: "Symbol of perseverance and excellence in academia" }
  ]
};

// Generate CSV content
function generateCSV() {
  let csv = '';
  
  // Personal Information Section
  csv += 'SECTION,FIELD,VALUE\n';
  csv += `Personal Information,Full Name,"${dataset.personalInfo.fullName}"\n`;
  csv += `Personal Information,Birth Date,${dataset.personalInfo.birthDate}\n`;
  csv += `Personal Information,Birth Place,"${dataset.personalInfo.birthPlace}"\n`;
  csv += `Personal Information,Death Date,${dataset.personalInfo.deathDate}\n`;
  csv += `Personal Information,Death Place,"${dataset.personalInfo.deathPlace}"\n`;
  csv += `Personal Information,Nationality,${dataset.personalInfo.nationality}\n`;
  csv += `Personal Information,Field,"${dataset.personalInfo.field}"\n`;
  csv += `Personal Information,Institutions,"${dataset.personalInfo.institutions}"\n`;
  csv += '\n';
  
  // Timeline (Education + Career)
  csv += 'CATEGORY,YEAR,EVENT\n';
  
  // Add education events
  dataset.education.forEach(item => {
    csv += `${item.category},${item.year},"${item.event}"\n`;
  });
  
  // Add career milestones
  dataset.careerMilestones.forEach(item => {
    csv += `${item.category},${item.year},"${item.event}"\n`;
  });
  csv += '\n';
  
  // Research Areas
  csv += 'RESEARCH_AREA,DESCRIPTION\n';
  dataset.researchAreas.forEach(item => {
    csv += `"${item.area}","${item.description}"\n`;
  });
  csv += '\n';
  
  // Publications
  csv += 'YEAR,TITLE,TYPE\n';
  dataset.publications.forEach(item => {
    csv += `${item.year},"${item.title}",${item.type}\n`;
  });
  csv += '\n';
  
  // Activism
  csv += 'ACTIVISM_AREA,DESCRIPTION\n';
  dataset.activism.forEach(item => {
    csv += `"${item.area}","${item.description}"\n`;
  });
  csv += '\n';
  
  // Legacy
  csv += 'LEGACY_ITEM,DESCRIPTION\n';
  dataset.legacy.forEach(item => {
    csv += `"${item.item}","${item.description}"\n`;
  });
  csv += '\n';
  
  // Historical Significance
  csv += 'HISTORICAL_SIGNIFICANCE\n';
  dataset.historicalSignificance.forEach(item => {
    csv += `"${item.point}"\n`;
  });
  
  return csv;
}

// Generate and save CSV
const csvContent = generateCSV();
fs.writeFileSync('lucia-de-brouckere-dataset.csv', csvContent, 'utf8');

console.log('✅ CSV file generated successfully!');
console.log('📄 File saved to: lucia-de-brouckere-dataset.csv');
console.log('\n📊 Dataset structure:');
console.log('- Personal Information (8 fields)');
console.log('- Timeline (19 events: 5 education + 14 career)');
console.log('- Research Areas (6 areas)');
console.log('- Publications (3 entries)');
console.log('- Activism (8 areas)');
console.log('- Legacy (7 items)');
console.log('- Historical Significance (10 points)');
