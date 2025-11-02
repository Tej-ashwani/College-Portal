import pdfParse from 'pdf-parse';
import fs from 'fs/promises';
import path from 'path';

export const parseResume = async (filePath) => {
  try {
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.pdf') {
      return await parsePDF(filePath);
    } else if (ext === '.docx' || ext === '.doc') {
      // For Word documents, you might need a library like mammoth or docx
      // For now, we'll return a basic structure
      return {
        skills: [],
        projects: [],
        experience: [],
        education: []
      };
    }
    
    return {
      skills: [],
      projects: [],
      experience: [],
      education: []
    };
  } catch (error) {
    console.error('Error parsing resume:', error);
    return {
      skills: [],
      projects: [],
      experience: [],
      education: []
    };
  }
};

const parsePDF = async (filePath) => {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    const text = data.text.toLowerCase();
    
    // Extract skills (common keywords)
    const skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node.js', 'express', 'mongodb',
      'sql', 'html', 'css', 'c++', 'c#', 'angular', 'vue', 'django', 'flask',
      'git', 'aws', 'docker', 'kubernetes', 'machine learning', 'ai', 'data structures',
      'algorithms', 'web development', 'mobile development', 'ios', 'android'
    ];
    
    const extractedSkills = skillKeywords.filter(skill => 
      text.includes(skill.toLowerCase())
    );
    
    // Extract projects (basic pattern matching)
    const projectPattern = /(project|projects)[\s\S]*?([^\n]{20,200})/gi;
    const projects = [];
    let match;
    while ((match = projectPattern.exec(data.text)) !== null && projects.length < 5) {
      if (match[2] && match[2].length > 20) {
        projects.push({
          title: 'Project',
          description: match[2].substring(0, 200).trim(),
          technologies: []
        });
      }
    }
    
    // Extract education
    const educationPattern = /(bachelor|master|degree|university|college|b\.tech|m\.tech|mba)[\s\S]*?([^\n]{10,100})/gi;
    const education = [];
    while ((match = educationPattern.exec(data.text)) !== null && education.length < 3) {
      if (match[0] && match[0].length > 10) {
        education.push({
          institution: 'Institution',
          degree: match[0].substring(0, 100).trim(),
          year: ''
        });
      }
    }
    
    // Extract experience
    const expPattern = /(experience|intern|internship|worked|work)[\s\S]*?([^\n]{20,200})/gi;
    const experience = [];
    while ((match = expPattern.exec(data.text)) !== null && experience.length < 5) {
      if (match[2] && match[2].length > 20) {
        experience.push({
          title: 'Position',
          company: 'Company',
          duration: '',
          description: match[2].substring(0, 200).trim()
        });
      }
    }
    
    return {
      skills: [...new Set(extractedSkills)],
      projects: projects.slice(0, 5),
      experience: experience.slice(0, 5),
      education: education.slice(0, 3)
    };
  } catch (error) {
    console.error('Error parsing PDF:', error);
    return {
      skills: [],
      projects: [],
      experience: [],
      education: []
    };
  }
};

