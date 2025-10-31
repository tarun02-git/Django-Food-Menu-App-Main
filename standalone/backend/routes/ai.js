const express = require('express');
const { body, validationResult } = require('express-validator');
const aiService = require('../services/aiService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate questions for contract type
router.post('/questions', auth, [
  body('contractType').notEmpty().isIn([
    'employment', 'partnership', 'service', 'lease', 'purchase',
    'nda', 'licensing', 'franchise', 'joint-venture', 'merger', 'custom'
  ]),
  body('initialContext').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractType, initialContext } = req.body;

    const questions = await aiService.generateQuestions(contractType, initialContext);

    res.json({
      success: true,
      questions,
      contractType,
      totalQuestions: questions.length
    });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ 
      error: 'Failed to generate questions',
      message: error.message 
    });
  }
});

// Analyze answers and extract key points
router.post('/analyze', auth, [
  body('contractType').notEmpty(),
  body('questions').isArray(),
  body('answers').isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractType, questions, answers } = req.body;

    if (questions.length !== answers.length) {
      return res.status(400).json({ error: 'Questions and answers arrays must have the same length' });
    }

    const analysis = await aiService.analyzeAnswers(contractType, questions, answers);

    res.json({
      success: true,
      analysis,
      contractType,
      questionsAnswered: answers.filter(a => a && a.trim()).length
    });
  } catch (error) {
    console.error('Error analyzing answers:', error);
    res.status(500).json({ 
      error: 'Failed to analyze answers',
      message: error.message 
    });
  }
});

// Perform risk analysis
router.post('/risk-analysis', auth, [
  body('contractData').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractData } = req.body;

    const riskAnalysis = await aiService.performRiskAnalysis(contractData);

    res.json({
      success: true,
      riskAnalysis,
      overallRisk: riskAnalysis.overallRisk,
      riskPercentage: riskAnalysis.riskPercentage
    });
  } catch (error) {
    console.error('Error performing risk analysis:', error);
    res.status(500).json({ 
      error: 'Failed to perform risk analysis',
      message: error.message 
    });
  }
});

// Generate contract draft
router.post('/generate-draft', auth, [
  body('contractData').isObject(),
  body('bias').optional().isIn(['client', 'neutral', 'counterparty'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractData, bias = 'neutral' } = req.body;

    const draft = await aiService.generateDraft(contractData, bias);

    res.json({
      success: true,
      draft,
      bias,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error generating draft:', error);
    res.status(500).json({ 
      error: 'Failed to generate contract draft',
      message: error.message 
    });
  }
});

// Generate recommendations
router.post('/recommendations', auth, [
  body('riskAnalysis').isObject(),
  body('contractType').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { riskAnalysis, contractType } = req.body;

    const recommendations = await aiService.generateRecommendations(riskAnalysis, contractType);

    res.json({
      success: true,
      recommendations,
      contractType,
      totalRecommendations: recommendations.recommendations?.length || 0
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ 
      error: 'Failed to generate recommendations',
      message: error.message 
    });
  }
});

// Complete contract analysis workflow
router.post('/complete-analysis', auth, [
  body('contractType').notEmpty(),
  body('questions').isArray(),
  body('answers').isArray(),
  body('bias').optional().isIn(['client', 'neutral', 'counterparty'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractType, questions, answers, bias = 'neutral' } = req.body;

    // Step 1: Analyze answers
    const analysis = await aiService.analyzeAnswers(contractType, questions, answers);

    // Step 2: Perform risk analysis
    const contractData = {
      contractType,
      keyPoints: analysis.keyPoints,
      parties: analysis.parties || [],
      terms: analysis.requiredClauses || []
    };

    const riskAnalysis = await aiService.performRiskAnalysis(contractData);

    // Step 3: Generate recommendations
    const recommendations = await aiService.generateRecommendations(riskAnalysis, contractType);

    // Step 4: Generate draft
    const draft = await aiService.generateDraft(contractData, bias);

    res.json({
      success: true,
      analysis,
      riskAnalysis,
      recommendations,
      draft,
      bias,
      summary: {
        contractType,
        totalQuestions: questions.length,
        questionsAnswered: answers.filter(a => a && a.trim()).length,
        keyPointsExtracted: analysis.keyPoints?.length || 0,
        riskFactors: riskAnalysis.riskFactors?.length || 0,
        overallRisk: riskAnalysis.overallRisk,
        recommendationsCount: recommendations.recommendations?.length || 0
      }
    });
  } catch (error) {
    console.error('Error in complete analysis:', error);
    res.status(500).json({ 
      error: 'Failed to complete contract analysis',
      message: error.message 
    });
  }
});

module.exports = router; 