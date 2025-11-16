const PDFDocument = require('pdfkit');
const fs = require('fs');
const axios = require('axios');

// Dataset information about Lucia de Brouckère
const dataset = {
  title: "Lucia de Brouckère (1904-1982)",
  subtitle: "Belgian Chemist, University Professor, and Pioneer for Women in Science",
  
  sources: [
    "https://www.bestor.be/wiki/index.php/De_Brouckère,_Lucia_(1904-1982)",
    "https://fr.wikipedia.org/wiki/Lucia_de_Brouckère",
    "https://sciences.ulb.be/portraits/scientific-woman-of-the-week-lucia-de-brouckere",
    "https://www.culture.be/w/index.php?eID=tx_nawsecuredl&u=0&g=0&hash=03f5e47ef451b6f983dbffed451e9228b4db8d22&file=fileadmin/sites/culture/upload/culture_super_editor/culture_editor/documents/appel_a_projet_concours/ConcoursLuciaDeBrouckere.pdf"
  ],
  
  personalInfo: {
    fullName: "Lucia Florence Charlotte de Brouckère",
    birth: "July 13, 1904, Saint-Gilles, Belgium",
    death: "November 3, 1982 (age 78), Ixelles, Belgium",
    nationality: "Belgian",
    profession: "Chemist and University Professor",
    father: "Louis de Brouckère (socialist politician)",
    mother: "Gertrude Guïnsbourg"
  },
  
  education: [
    {
      period: "WWI (1914-1918)",
      description: "Fled to England with family, completed most of secondary education there"
    },
    {
      period: "1918",
      description: "Returned to Belgium after WWI"
    },
    {
      period: "1923",
      description: "Enrolled at Université libre de Bruxelles (ULB) to study chemistry"
    },
    {
      period: "1927/1932",
      description: "Obtained doctorate in chemical sciences",
      thesis: "L'absorption des électrolytes par les surfaces cristallines (The absorption of electrolytes by crystalline surfaces)",
      award: "Prix Stas from the Royal Academy of Belgium"
    },
    {
      period: "1933",
      description: "Obtained teaching certification (agrégation) in chemistry"
    }
  ],
  
  careerMilestones: [
    {
      year: "1927",
      achievement: "Became assistant to Professor Jean Timmermans in physical chemistry department at ULB"
    },
    {
      year: "1930-1932",
      achievement: "Lecturer in Ghent - FIRST WOMAN TO TEACH IN A FACULTY OF SCIENCES IN BELGIUM"
    },
    {
      year: "1933",
      achievement: "Promoted to chef de travaux (head of practical work) - highest academic position held by a woman at that time"
    },
    {
      year: "1937",
      achievement: "Appointed chargé de cours (lecturer) - FIRST BELGIAN WOMAN TO ACHIEVE THIS POSITION"
    },
    {
      year: "1937-1940",
      achievement: "Taught 'Elements of General Chemistry' at ULB"
    },
    {
      year: "1941-1945",
      achievement: "During WWII, fled to London and participated in chemistry research for military purposes for Belgian government in exile"
    },
    {
      year: "1944",
      achievement: "Directed the Chemical Industries Section at the Ministry of Economic Affairs (Belgian government in exile)"
    },
    {
      year: "1945",
      achievement: "Appointed FULL PROFESSOR (professeur ordinaire) - FIRST WOMAN TO BECOME A FULL PROFESSOR IN A BELGIAN FACULTY OF SCIENCES"
    },
    {
      year: "1951",
      achievement: "Head of the Mineralogy and Analysis Laboratory"
    },
    {
      year: "1958",
      achievement: "President of the Belgian Chemical Society (Société belge de Chimie)"
    },
    {
      year: "1959-1960",
      achievement: "Vice-Dean of the Faculty of Sciences at ULB"
    },
    {
      year: "1960-1962",
      achievement: "DEAN OF THE FACULTY OF SCIENCES AT ULB - first woman in this position"
    },
    {
      year: "1965",
      achievement: "Joined the Board of Directors of the International Institutes of Physics and Chemistry Solvay"
    },
    {
      year: "1974",
      achievement: "Retired with emeritus status"
    }
  ],
  
  researchFocus: [
    "Electrolyte absorption by crystalline surfaces (1930s)",
    "Colloids and macromolecules (1950s)",
    "Thermodynamics and liquid phase research (collaboration with Ilya Prigogine)",
    "Physical chemistry",
    "Analytical chemistry",
    "General chemistry education and curriculum development"
  ],
  
  teachingContributions: [
    "Taught General Chemistry, Analytical Chemistry, and Physical Chemistry",
    "Reorganized ULB's chemistry department for modern teaching and research",
    "Developed curriculum making general chemistry a distinct branch",
    "Invited foreign speakers and experts",
    "Emphasized practical work-oriented training",
    "Published textbook: 'Chimie générale' (General Chemistry), 1971",
    "Trained future chemistry teachers",
    "Co-founded Jeunesses Scientifiques de Belgique (Scientific Youth of Belgium)"
  ],
  
  awardsRecognition: [
    {
      year: "1927",
      award: "Prix Stas from the Royal Academy of Belgium (for doctoral thesis)"
    },
    {
      year: "1953",
      award: "Prix Wetrems for research quality"
    }
  ],
  
  socialActivism: [
    {
      year: "1934",
      role: "FIRST WOMAN PRESIDENT of the World Committee of Women Against War and Fascism"
    },
    {
      year: "1936",
      role: "Fought for the defense of Republican Spain"
    },
    {
      year: "1962",
      role: "Co-founder of 'La Famille heureuse' (The Happy Family) - family planning organization"
    },
    {
      year: "Post-1968",
      role: "President of the ULB Reform Commission following student uprisings"
    },
    {
      role: "President of the Centre d'Action Laïque (Secular Action Center)"
    },
    {
      role: "Fought for the suspension of anti-abortion laws"
    },
    {
      role: "Defender of democratic values, free inquiry, and women's rights"
    },
    {
      role: "Member of the Foundation for Moral Assistance to Female Detainees"
    }
  ],
  
  publications: [
    "Chimie générale (General Chemistry), Presses universitaires de Bruxelles, 1963/1971",
    "Évolution de la pensée scientifique : évolution des notions d'atomes et d'élément (Evolution of Scientific Thought: Evolution of the Concepts of Atoms and Elements), Fédération des amis de la morale laïque, 1982",
    "Le principe du libre examen et son prolongement : la laïcité (The Principle of Free Inquiry and its Extension: Secularism), U.A.E, 1979"
  ],
  
  notableQuote: "What struck me during my research is the extraordinary internal coherence of theories that experience has inexorably demonstrated to be inaccurate. This should incite us to prudence and modesty. The so-called exact and natural sciences reveal no absolute, definitive, stereotyped, immutable Truth, no Truth existing outside of time and space that one need only pick like the famous apple! The sciences propose partial truths that must constantly be not only corrected, but reviewed in their very foundations. They require the constant application of the principle of free inquiry which is the basis of our secular morality.",
  
  legacy: [
    {
      year: "1974",
      item: "Lucia de Brouckère Fund created to support young chemistry researchers"
    },
    {
      year: "1983",
      item: "Lucia de Brouckère Foundation established to promote science dissemination"
    },
    {
      year: "1984",
      item: "ULB Faculty of Sciences inaugurated 'Square Lucia de Brouckère' at the Plaine campus"
    },
    {
      year: "1993",
      item: "Collection of writings published: 'Science et libre examen. Un hommage à Lucia de Brouckère'"
    },
    {
      year: "1996",
      item: "Haute École Lucia de Brouckère (higher education institution) named in her honor"
    },
    {
      year: "2023",
      item: "One of Belgium's largest research supercomputers named 'Lucia' in her honor"
    },
    {
      item: "Brussels 'Maison de la Laïcité' (House of Secularism) named after her"
    }
  ],
  
  historicalSignificance: [
    "First woman to teach in a Belgian Faculty of Sciences (1930-1932)",
    "First Belgian woman appointed as chargé de cours (lecturer) (1937)",
    "First woman to become a full professor in a Belgian Faculty of Sciences (1945)",
    "First woman Dean of the Faculty of Sciences at ULB (1960-1962)",
    "Pioneer who broke multiple gender barriers in Belgian academia",
    "Combined scientific excellence with social activism",
    "Defended democratic values, women's rights, and secular principles throughout her life",
    "Active during both World Wars and the rise of fascism in Europe",
    "Participated in post-WWII women's rights movement",
    "Involved in 1968 student movement reforms in higher education"
  ]
};

// Function to create PDF
function generatePDF() {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 }
  });

  const outputPath = '/vercel/sandbox/lucia-de-brouckere-dataset.pdf';
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // Helper functions
  function addTitle(text, fontSize = 24) {
    doc.fontSize(fontSize)
       .fillColor('#1a1a1a')
       .font('Helvetica-Bold')
       .text(text, { align: 'center' })
       .moveDown(0.5);
  }

  function addSubtitle(text, fontSize = 14) {
    doc.fontSize(fontSize)
       .fillColor('#4a4a4a')
       .font('Helvetica-Oblique')
       .text(text, { align: 'center' })
       .moveDown(1);
  }

  function addSectionHeader(text) {
    doc.fontSize(16)
       .fillColor('#2c5aa0')
       .font('Helvetica-Bold')
       .text(text)
       .moveDown(0.3);
  }

  function addSubsectionHeader(text) {
    doc.fontSize(12)
       .fillColor('#1a1a1a')
       .font('Helvetica-Bold')
       .text(text)
       .moveDown(0.2);
  }

  function addText(text, indent = 0) {
    doc.fontSize(10)
       .fillColor('#1a1a1a')
       .font('Helvetica')
       .text(text, { indent: indent })
       .moveDown(0.3);
  }

  function addBullet(text) {
    doc.fontSize(10)
       .fillColor('#1a1a1a')
       .font('Helvetica')
       .text('• ' + text, { indent: 20 })
       .moveDown(0.2);
  }

  function addLine() {
    doc.moveTo(50, doc.y)
       .lineTo(545, doc.y)
       .strokeColor('#cccccc')
       .stroke()
       .moveDown(0.5);
  }

  // Cover Page
  doc.moveDown(3);
  addTitle(dataset.title, 28);
  addSubtitle(dataset.subtitle, 16);
  
  doc.moveDown(2);
  addLine();
  doc.moveDown(1);
  
  doc.fontSize(12)
     .fillColor('#4a4a4a')
     .font('Helvetica')
     .text('Comprehensive Dataset', { align: 'center' })
     .moveDown(0.3)
     .text('Compiled from Multiple Historical Sources', { align: 'center' })
     .moveDown(2);
  
  doc.fontSize(10)
     .fillColor('#666666')
     .font('Helvetica-Oblique')
     .text('Generated: ' + new Date().toLocaleDateString('en-US', { 
       year: 'numeric', 
       month: 'long', 
       day: 'numeric' 
     }), { align: 'center' });

  // New page for content
  doc.addPage();

  // Table of Contents
  addSectionHeader('TABLE OF CONTENTS');
  addLine();
  const sections = [
    '1. Personal Information',
    '2. Education',
    '3. Career Milestones',
    '4. Research Focus',
    '5. Teaching Contributions',
    '6. Awards & Recognition',
    '7. Social & Political Activism',
    '8. Publications',
    '9. Notable Quote',
    '10. Legacy',
    '11. Historical Significance',
    '12. Sources'
  ];
  sections.forEach(section => addBullet(section));
  
  doc.addPage();

  // 1. Personal Information
  addSectionHeader('1. PERSONAL INFORMATION');
  addLine();
  addSubsectionHeader('Full Name:');
  addText(dataset.personalInfo.fullName, 20);
  addSubsectionHeader('Birth:');
  addText(dataset.personalInfo.birth, 20);
  addSubsectionHeader('Death:');
  addText(dataset.personalInfo.death, 20);
  addSubsectionHeader('Nationality:');
  addText(dataset.personalInfo.nationality, 20);
  addSubsectionHeader('Profession:');
  addText(dataset.personalInfo.profession, 20);
  addSubsectionHeader('Family:');
  addText('Father: ' + dataset.personalInfo.father, 20);
  addText('Mother: ' + dataset.personalInfo.mother, 20);
  doc.moveDown(1);

  // 2. Education
  addSectionHeader('2. EDUCATION');
  addLine();
  dataset.education.forEach(edu => {
    addSubsectionHeader(edu.period);
    addText(edu.description, 20);
    if (edu.thesis) {
      addText('Thesis: ' + edu.thesis, 20);
    }
    if (edu.award) {
      addText('Award: ' + edu.award, 20);
    }
    doc.moveDown(0.3);
  });

  doc.addPage();

  // 3. Career Milestones
  addSectionHeader('3. CAREER MILESTONES');
  addLine();
  dataset.careerMilestones.forEach(milestone => {
    doc.fontSize(10)
       .fillColor('#2c5aa0')
       .font('Helvetica-Bold')
       .text(milestone.year, { continued: true })
       .fillColor('#1a1a1a')
       .font('Helvetica')
       .text(' - ' + milestone.achievement)
       .moveDown(0.3);
  });

  doc.addPage();

  // 4. Research Focus
  addSectionHeader('4. RESEARCH FOCUS');
  addLine();
  dataset.researchFocus.forEach(focus => addBullet(focus));
  doc.moveDown(1);

  // 5. Teaching Contributions
  addSectionHeader('5. TEACHING CONTRIBUTIONS');
  addLine();
  dataset.teachingContributions.forEach(contribution => addBullet(contribution));

  doc.addPage();

  // 6. Awards & Recognition
  addSectionHeader('6. AWARDS & RECOGNITION');
  addLine();
  dataset.awardsRecognition.forEach(award => {
    doc.fontSize(10)
       .fillColor('#2c5aa0')
       .font('Helvetica-Bold')
       .text(award.year, { continued: true })
       .fillColor('#1a1a1a')
       .font('Helvetica')
       .text(' - ' + award.award)
       .moveDown(0.3);
  });
  doc.moveDown(1);

  // 7. Social & Political Activism
  addSectionHeader('7. SOCIAL & POLITICAL ACTIVISM');
  addLine();
  dataset.socialActivism.forEach(activism => {
    if (activism.year) {
      doc.fontSize(10)
         .fillColor('#2c5aa0')
         .font('Helvetica-Bold')
         .text(activism.year, { continued: true })
         .fillColor('#1a1a1a')
         .font('Helvetica')
         .text(' - ' + activism.role)
         .moveDown(0.3);
    } else {
      addBullet(activism.role);
    }
  });

  doc.addPage();

  // 8. Publications
  addSectionHeader('8. PUBLICATIONS');
  addLine();
  dataset.publications.forEach(pub => addBullet(pub));
  doc.moveDown(1);

  // 9. Notable Quote
  addSectionHeader('9. NOTABLE QUOTE');
  addLine();
  doc.fontSize(11)
     .fillColor('#4a4a4a')
     .font('Helvetica-Oblique')
     .text('"' + dataset.notableQuote + '"', { align: 'justify', indent: 20 })
     .moveDown(1);

  doc.addPage();

  // 10. Legacy
  addSectionHeader('10. LEGACY');
  addLine();
  dataset.legacy.forEach(item => {
    if (item.year) {
      doc.fontSize(10)
         .fillColor('#2c5aa0')
         .font('Helvetica-Bold')
         .text(item.year, { continued: true })
         .fillColor('#1a1a1a')
         .font('Helvetica')
         .text(' - ' + item.item)
         .moveDown(0.3);
    } else {
      addBullet(item.item);
    }
  });

  doc.addPage();

  // 11. Historical Significance
  addSectionHeader('11. HISTORICAL SIGNIFICANCE');
  addLine();
  dataset.historicalSignificance.forEach(significance => addBullet(significance));
  doc.moveDown(1);

  // 12. Sources
  addSectionHeader('12. SOURCES');
  addLine();
  addText('This dataset was compiled from the following sources:');
  doc.moveDown(0.5);
  dataset.sources.forEach((source, index) => {
    doc.fontSize(9)
       .fillColor('#2c5aa0')
       .font('Helvetica')
       .text(`[${index + 1}] ${source}`, { link: source })
       .moveDown(0.3);
  });

  // Footer on last page
  doc.moveDown(2);
  addLine();
  doc.fontSize(8)
     .fillColor('#999999')
     .font('Helvetica-Oblique')
     .text('This document is a comprehensive dataset about Lucia de Brouckère, compiled for educational and research purposes.', { align: 'center' });

  // Finalize PDF
  doc.end();

  stream.on('finish', () => {
    console.log('✅ PDF generated successfully!');
    console.log(`📄 File saved to: ${outputPath}`);
    console.log(`📊 Dataset includes:`);
    console.log(`   - Personal information`);
    console.log(`   - ${dataset.education.length} education milestones`);
    console.log(`   - ${dataset.careerMilestones.length} career milestones`);
    console.log(`   - ${dataset.researchFocus.length} research areas`);
    console.log(`   - ${dataset.teachingContributions.length} teaching contributions`);
    console.log(`   - ${dataset.awardsRecognition.length} awards`);
    console.log(`   - ${dataset.socialActivism.length} activism activities`);
    console.log(`   - ${dataset.publications.length} publications`);
    console.log(`   - ${dataset.legacy.length} legacy items`);
    console.log(`   - ${dataset.historicalSignificance.length} historical significance points`);
    console.log(`   - ${dataset.sources.length} source references`);
  });

  stream.on('error', (err) => {
    console.error('❌ Error generating PDF:', err);
  });
}

// Generate the PDF
console.log('🚀 Starting PDF generation for Lucia de Brouckère dataset...');
generatePDF();
