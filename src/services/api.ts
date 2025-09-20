import { JobDescription, Resume, ApiResponse } from '../types';

// Mock API service - in production, these would call actual backend endpoints
export const api = {
  async parseJobDescription(content: string, fileName?: string): Promise<JobDescription> {
    // Simulate parsing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const skills = this.extractSkills(content);
    const certifications = this.extractCertifications(content);
    const requirements = content.split('\n').filter(line => 
      line.toLowerCase().includes('required') || 
      line.toLowerCase().includes('must have') ||
      line.toLowerCase().includes('experience') ||
      line.toLowerCase().includes('qualification') ||
      line.toLowerCase().includes('should have')
    ).slice(0, 8);
    
    // Extract additional details
    const experienceMatch = content.match(/(\d+)\+?\s*years?\s*(?:of\s*)?experience/i);
    const locationMatch = content.match(/location[:\s]+([^\n\r]+)/i);
    const companyMatch = fileName ? fileName.split('_')[0] : content.match(/company[:\s]+([^\n\r]+)/i)?.[1];
    
    return {
      id: Date.now().toString(),
      content,
      title: fileName || 'Job Description',
      company: companyMatch || 'Company Name',
      requirements,
      skills,
      certifications,
      experience_level: experienceMatch ? `${experienceMatch[1]}+ years` : 'Not specified',
      location: locationMatch?.[1]?.trim() || 'Not specified',
      uploadedAt: new Date(),
      confirmed: false
    };
  },

  async parseResume(file: File): Promise<Resume> {
    // Simulate parsing time
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000));
    
    // Simulate occasional parsing failures
    if (Math.random() < 0.05) {
      return {
        id: Date.now().toString() + Math.random(),
        fileName: file.name,
        content: '',
        parseStatus: 'failed',
        parseError: 'Unsupported file format or corrupted file',
        parsedData: {
          name: 'Parse Failed',
          email: '',
          skills: [],
          experience: [],
          education: [],
          certifications: [],
          projects: [],
          workExperience: []
        },
        uploadedAt: new Date()
      };
    }
    
    const content = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string || '');
      reader.readAsText(file);
    });
    
    const parsedData = this.mockParseResume(content, file.name);
    
    return {
      id: Date.now().toString() + Math.random(),
      fileName: file.name,
      content,
      parseStatus: 'success',
      parsedData,
      uploadedAt: new Date()
    };
  },

  mockParseResume(content: string, fileName: string) {
    const lines = content.toLowerCase();
    
    // Extract name
    const nameMatch = fileName.replace(/\.(pdf|docx?|txt)$/i, '').replace(/[_-]/g, ' ');
    
    // Extract contact info
    const emailMatch = content.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    const phoneMatch = content.match(/(\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})/);
    
    // Extract skills
    const skills = this.extractSkills(content);
    const certifications = this.extractCertifications(content);
    
    // Mock projects
    const projects = [
      {
        name: 'E-commerce Web Application',
        description: 'Built a full-stack e-commerce platform with user authentication and payment integration',
        technologies: ['React', 'Node.js', 'MongoDB', 'Stripe API']
      },
      {
        name: 'Data Analytics Dashboard',
        description: 'Created interactive dashboard for business intelligence and data visualization',
        technologies: ['Python', 'Pandas', 'Plotly', 'SQL']
      }
    ].slice(0, Math.floor(Math.random() * 3) + 1);
    
    // Mock work experience
    const workExperience = [
      {
        company: 'Tech Corp Inc.',
        position: 'Software Developer',
        duration: '2020 - Present',
        description: 'Developed web applications using modern frameworks and technologies.'
      },
      {
        company: 'StartupXYZ',
        position: 'Junior Developer',
        duration: '2018 - 2020',
        description: 'Built responsive websites and collaborated with cross-functional teams.'
      }
    ].slice(0, Math.floor(Math.random() * 3) + 1);
    
    return {
      name: nameMatch || 'Unknown Candidate',
      email: emailMatch?.[0] || '',
      phone: phoneMatch?.[0] || '',
      skills,
      experience: ['3+ years Software Development', '2+ years Web Development'],
      education: ['Bachelor of Computer Science', 'Relevant Coursework in Data Structures'],
      certifications,
      projects,
      workExperience,
      languages: ['English (Native)', 'Spanish (Conversational)']
    };
  },

  extractSkills(text: string): string[] {
    const commonSkills = [
      'JavaScript', 'React', 'TypeScript', 'Node.js', 'Python', 'Java', 'C++', 'SQL',
      'AWS', 'Docker', 'Kubernetes', 'Git', 'HTML', 'CSS', 'MongoDB', 'PostgreSQL',
      'Machine Learning', 'Data Analysis', 'Project Management', 'Agile', 'Scrum',
      'Vue.js', 'Angular', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'REST API',
      'GraphQL', 'Redis', 'Elasticsearch', 'Jenkins', 'CI/CD', 'Microservices',
      'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Matplotlib', 'Tableau', 'Power BI'
    ];
    
    return commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
  },

  extractCertifications(text: string): string[] {
    const commonCertifications = [
      'AWS Certified Developer', 'Google Cloud Professional', 'Microsoft Azure',
      'Certified Kubernetes Administrator', 'PMP', 'Scrum Master',
      'Oracle Certified Professional', 'Cisco CCNA', 'CompTIA Security+',
      'Google Analytics', 'Salesforce Administrator', 'Tableau Desktop Specialist'
    ];
    
    return commonCertifications.filter(cert => 
      text.toLowerCase().includes(cert.toLowerCase())
    );
  },

  async processRelevanceCheck(jd: JobDescription, resumes: Resume[]): Promise<ApiResponse> {
    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const startTime = Date.now();
    
    // Mock relevance calculation with more sophisticated scoring
    const results = resumes
      .filter(resume => resume.parseStatus === 'success')
      .map((resume) => {
        // Calculate base score based on skill matches
        const skillMatches = jd.skills.filter(skill => 
          resume.parsedData.skills.some(resumeSkill => 
            resumeSkill.toLowerCase().includes(skill.toLowerCase())
          )
        );
        
        const certMatches = jd.certifications?.filter(cert => 
          resume.parsedData.certifications.some(resumeCert => 
            resumeCert.toLowerCase().includes(cert.toLowerCase())
          )
        ) || [];
        
        // Calculate score (0-100)
        const skillScore = (skillMatches.length / Math.max(jd.skills.length, 1)) * 60;
        const certScore = (certMatches.length / Math.max(jd.certifications?.length || 1, 1)) * 20;
        const experienceScore = Math.random() * 20; // Mock experience evaluation
        
        const relevanceScore = Math.min(100, Math.round(skillScore + certScore + experienceScore));
        
        // Determine fit verdict
        let fitVerdict: 'High' | 'Medium' | 'Low';
        if (relevanceScore >= 80) fitVerdict = 'High';
        else if (relevanceScore >= 50) fitVerdict = 'Medium';
        else fitVerdict = 'Low';
        
        const missingSkills = jd.skills.filter(skill => !skillMatches.includes(skill));
        const missingCertifications = (jd.certifications || []).filter(cert => !certMatches.includes(cert));
        
        // Generate personalized feedback
        const personalizedFeedback = this.generatePersonalizedFeedback(
          resume.parsedData.name,
          relevanceScore,
          fitVerdict,
          missingSkills,
          missingCertifications,
          jd.title || 'this role'
        );
        
        const strengthAreas = [
          'Strong technical foundation',
          'Relevant project experience',
          'Good educational background'
        ].slice(0, Math.floor(Math.random() * 3) + 1);
        
        const improvementAreas = [
          'Expand cloud technology expertise',
          'Gain more industry certifications',
          'Develop leadership experience'
        ].slice(0, Math.floor(Math.random() * 2) + 1);
        
        return {
          candidateId: resume.id,
          candidateName: resume.parsedData.name,
          relevanceScore,
          fitVerdict,
          matchedSkills: skillMatches,
          missingSkills: missingSkills.slice(0, 5),
          missingCertifications: missingCertifications.slice(0, 3),
          missingProjects: ['Portfolio Website', 'Open Source Contributions'].slice(0, Math.floor(Math.random() * 2)),
          strengthAreas,
          improvementAreas,
          personalizedFeedback,
          overallFeedback: fitVerdict === 'High' 
            ? 'Excellent candidate with strong alignment to job requirements.'
            : fitVerdict === 'Medium'
            ? 'Good candidate with some areas for development.'
            : 'Candidate needs significant improvement to meet job requirements.',
          resume
        };
      }).sort((a, b) => b.relevanceScore - a.relevanceScore);

    const processingTime = Date.now() - startTime;
    const topCandidates = results.slice(0, 3);
    const highFitCount = results.filter(r => r.fitVerdict === 'High').length;
    const mediumFitCount = results.filter(r => r.fitVerdict === 'Medium').length;
    const lowFitCount = results.filter(r => r.fitVerdict === 'Low').length;

    return {
      results,
      summary: {
        totalCandidates: resumes.filter(r => r.parseStatus === 'success').length,
        averageScore: Math.round(results.reduce((sum, r) => sum + r.relevanceScore, 0) / results.length),
        highFitCount,
        mediumFitCount,
        lowFitCount,
        topSkillsFound: ['JavaScript', 'React', 'Python', 'SQL', 'AWS'],
        topCandidates,
        processingTime
      }
    };
  },

  generatePersonalizedFeedback(
    name: string, 
    score: number, 
    verdict: string, 
    missingSkills: string[], 
    missingCerts: string[], 
    jobTitle: string
  ): string {
    let feedback = `Hi ${name}, based on your resume evaluation for ${jobTitle}:\n\n`;
    
    if (verdict === 'High') {
      feedback += `🎉 Excellent match! You have ${score}% relevance for this role.\n\n`;
      feedback += "Strengths:\n• Strong technical skills alignment\n• Relevant experience and projects\n\n";
    } else if (verdict === 'Medium') {
      feedback += `👍 Good potential! You scored ${score}% relevance for this role.\n\n`;
    } else {
      feedback += `📈 Room for improvement. You scored ${score}% relevance for this role.\n\n`;
    }
    
    if (missingSkills.length > 0) {
      feedback += `🎯 Skills to develop:\n`;
      missingSkills.slice(0, 3).forEach(skill => {
        feedback += `• ${skill} - Consider online courses or projects\n`;
      });
      feedback += '\n';
    }
    
    if (missingCerts.length > 0) {
      feedback += `📜 Recommended certifications:\n`;
      missingCerts.slice(0, 2).forEach(cert => {
        feedback += `• ${cert}\n`;
      });
      feedback += '\n';
    }
    
    feedback += "💡 Next steps:\n";
    feedback += "• Build projects showcasing missing skills\n";
    feedback += "• Update your resume with relevant keywords\n";
    feedback += "• Consider internships or freelance work in target areas";
    
    return feedback;
  },

  async exportResults(results: any[], format: 'csv' | 'json'): Promise<Blob> {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (format === 'json') {
      return new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    } else {
      const csvContent = [
        'Candidate Name,Relevance Score,Fit Verdict,Matched Skills,Missing Skills,Missing Certifications,Personalized Feedback',
        ...results.map(r => 
          `"${r.candidateName}",${r.relevanceScore},"${r.fitVerdict}","${r.matchedSkills.join('; ')}","${r.missingSkills.join('; ')}","${r.missingCertifications.join('; ')}","${r.personalizedFeedback.replace(/"/g, '""')}"`
        )
      ].join('\n');
      
      return new Blob([csvContent], { type: 'text/csv' });
    }
  },

  async storeToDashboard(results: any[]): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    // Mock storing to dashboard - in production, this would save to database
    console.log('Results stored to dashboard:', results.length, 'candidates');
  },

  async explainResult(result: any): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const scoreReason = result.relevanceScore >= 80 
      ? "This candidate shows excellent alignment with the job requirements"
      : result.relevanceScore >= 50 
      ? "This candidate has moderate alignment with some gaps"
      : "This candidate has limited alignment with the job requirements";
    
    return `${scoreReason}. They demonstrate strong skills in ${result.matchedSkills.slice(0, 3).join(', ')}${result.missingSkills.length > 0 ? ` but would benefit from developing ${result.missingSkills.slice(0, 2).join(', ')}.` : '.'}`;
  },

  async summarizeJobDescription(jd: JobDescription): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return `🎯 Top 5 Requirements for ${jd.title}:\n\n1. ${jd.skills[0] || 'Technical expertise'} - Core technical skill\n2. ${jd.experience_level || '2+ years experience'} - Experience requirement\n3. ${jd.skills[1] || 'Problem-solving'} - Analytical thinking\n4. Team collaboration and communication skills\n5. ${jd.certifications?.[0] || 'Relevant certifications'} - Professional credentials\n\n📍 Location: ${jd.location}\n🏢 Company: ${jd.company}`;
  },

  async generateImprovementSuggestions(result: any): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let suggestions = `🚀 Improvement Plan for ${result.candidateName}:\n\n`;
    
    if (result.missingSkills.length > 0) {
      suggestions += `📚 Skills Development:\n`;
      result.missingSkills.slice(0, 3).forEach((skill: string, index: number) => {
        suggestions += `${index + 1}. Learn ${skill} - Start with online tutorials and build a project\n`;
      });
      suggestions += '\n';
    }
    
    if (result.missingCertifications.length > 0) {
      suggestions += `🏆 Certification Goals:\n`;
      result.missingCertifications.slice(0, 2).forEach((cert: string, index: number) => {
        suggestions += `${index + 1}. Pursue ${cert} certification\n`;
      });
      suggestions += '\n';
    }
    
    suggestions += `💼 Action Items:\n`;
    suggestions += `• Build 2-3 projects showcasing missing skills\n`;
    suggestions += `• Update LinkedIn profile with new skills\n`;
    suggestions += `• Join relevant professional communities\n`;
    suggestions += `• Consider mentorship or internship opportunities`;
    
    return suggestions;
  }
};