const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  constructor() {
    this.model = 'gpt-4';
    this.maxTokens = 4000;
  }

  // Generate questions based on contract type
  async generateQuestions(contractType, initialContext = '') {
    try {
      const prompt = `You are an expert legal AI assistant specializing in contract drafting. 
      
      Contract Type: ${contractType}
      Initial Context: ${initialContext}
      
      Generate 8-12 specific, relevant questions to gather essential information for drafting this type of contract. 
      Focus on:
      1. Parties involved and their roles
      2. Key terms and conditions
      3. Financial considerations
      4. Legal requirements
      5. Risk factors
      6. Special clauses needed
      
      Format your response as a JSON array with objects containing:
      {
        "question": "The question text",
        "category": "parties|terms|financial|legal|risk|special",
        "importance": 1-5 (5 being most critical),
        "followUp": "Optional follow-up question if needed"
      }
      
      Make questions specific, professional, and legally relevant.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: 0.7
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error generating questions:', error);
      throw new Error('Failed to generate questions');
    }
  }

  // Analyze answers and extract key points
  async analyzeAnswers(contractType, questions, answers) {
    try {
      const prompt = `You are an expert legal AI assistant analyzing contract requirements.
      
      Contract Type: ${contractType}
      
      Questions and Answers:
      ${questions.map((q, i) => `${i + 1}. ${q.question}\nAnswer: ${answers[i] || 'Not provided'}`).join('\n')}
      
      Analyze the provided information and extract:
      1. Key legal points that need to be addressed
      2. Potential risk factors
      3. Required contract clauses
      4. Parties and their responsibilities
      5. Financial terms and conditions
      6. Special considerations or unique requirements
      
      Format your response as JSON:
      {
        "keyPoints": [
          {
            "point": "Key point description",
            "category": "legal|risk|financial|parties|special",
            "priority": 1-5,
            "action": "What needs to be done"
          }
        ],
        "riskFactors": [
          {
            "factor": "Risk description",
            "level": "low|medium|high|critical",
            "mitigation": "How to address this risk"
          }
        ],
        "requiredClauses": [
          {
            "clause": "Clause name",
            "description": "What this clause should cover",
            "importance": "essential|important|optional"
          }
        ]
      }`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: 0.5
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error analyzing answers:', error);
      throw new Error('Failed to analyze answers');
    }
  }

  // Perform risk analysis
  async performRiskAnalysis(contractData) {
    try {
      const prompt = `You are an expert legal risk analyst. Analyze the following contract information for potential risks:
      
      Contract Type: ${contractData.contractType}
      Key Points: ${JSON.stringify(contractData.keyPoints)}
      Parties: ${JSON.stringify(contractData.parties)}
      Terms: ${JSON.stringify(contractData.terms)}
      
      Perform a comprehensive risk analysis including:
      1. Legal risks
      2. Financial risks
      3. Operational risks
      4. Compliance risks
      5. Reputational risks
      
      For each risk factor, provide:
      - Risk level (1-10 scale)
      - Probability (low|medium|high)
      - Impact assessment
      - Mitigation strategies
      - Recommended clauses or protections
      
      Format response as JSON:
      {
        "overallRisk": 1-100,
        "riskFactors": [
          {
            "factor": "Risk name",
            "category": "legal|financial|operational|compliance|reputation",
            "riskLevel": 1-10,
            "probability": "low|medium|high",
            "impact": "low|medium|high|critical",
            "description": "Detailed risk description",
            "mitigation": ["Strategy 1", "Strategy 2"],
            "recommendations": ["Recommendation 1", "Recommendation 2"]
          }
        ],
        "riskPercentage": 1-100,
        "summary": "Overall risk assessment summary"
      }`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: 0.3
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error performing risk analysis:', error);
      throw new Error('Failed to perform risk analysis');
    }
  }

  // Generate contract draft
  async generateDraft(contractData, bias = 'neutral') {
    try {
      const prompt = `You are an expert contract drafter. Generate a professional contract draft based on the following information:
      
      Contract Type: ${contractData.contractType}
      Parties: ${JSON.stringify(contractData.parties)}
      Key Terms: ${JSON.stringify(contractData.keyTerms)}
      Risk Analysis: ${JSON.stringify(contractData.riskAnalysis)}
      Bias Preference: ${bias} (client|neutral|counterparty)
      
      Generate a comprehensive contract draft with:
      1. Professional formatting and structure
      2. All necessary legal clauses
      3. Risk mitigation provisions
      4. Clear party responsibilities
      5. Appropriate bias based on preference
      6. Standard legal language and formatting
      
      Structure the contract with:
      - Preamble and definitions
      - Main terms and conditions
      - Risk and liability provisions
      - Dispute resolution
      - Termination clauses
      - Governing law and jurisdiction
      - Signatures section
      
      Format as a professional legal document with proper sections and numbering.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 6000,
        temperature: 0.4
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('Error generating draft:', error);
      throw new Error('Failed to generate contract draft');
    }
  }

  // Generate recommendations based on risk analysis
  async generateRecommendations(riskAnalysis, contractType) {
    try {
      const prompt = `Based on the following risk analysis for a ${contractType} contract, generate specific recommendations:
      
      Risk Analysis: ${JSON.stringify(riskAnalysis)}
      
      Provide actionable recommendations in these categories:
      1. Contract Structure Improvements
      2. Risk Mitigation Strategies
      3. Legal Protections
      4. Operational Safeguards
      5. Compliance Measures
      
      Format as JSON:
      {
        "recommendations": [
          {
            "category": "structure|risk|legal|operational|compliance",
            "recommendation": "Specific recommendation",
            "priority": "high|medium|low",
            "implementation": "How to implement",
            "benefit": "Expected benefit"
          }
        ],
        "priorityActions": ["Action 1", "Action 2", "Action 3"]
      }`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: this.maxTokens,
        temperature: 0.5
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw new Error('Failed to generate recommendations');
    }
  }
}

module.exports = new AIService(); 