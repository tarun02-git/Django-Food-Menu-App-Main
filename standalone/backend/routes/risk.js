const express = require('express');
const { body, validationResult } = require('express-validator');
const aiService = require('../services/aiService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Perform comprehensive risk analysis
router.post('/analyze', auth, [
  body('contractData').isObject(),
  body('contractType').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { contractData, contractType } = req.body;

    // Perform risk analysis
    const riskAnalysis = await aiService.performRiskAnalysis(contractData);

    // Generate recommendations based on risk analysis
    const recommendations = await aiService.generateRecommendations(riskAnalysis, contractType);

    res.json({
      success: true,
      riskAnalysis,
      recommendations,
      summary: {
        overallRisk: riskAnalysis.overallRisk,
        riskPercentage: riskAnalysis.riskPercentage,
        riskFactors: riskAnalysis.riskFactors?.length || 0,
        recommendations: recommendations.recommendations?.length || 0
      }
    });
  } catch (error) {
    console.error('Error in risk analysis:', error);
    res.status(500).json({ 
      error: 'Failed to perform risk analysis',
      message: error.message 
    });
  }
});

// Get risk assessment for existing contract
router.get('/contract/:contractId', auth, async (req, res) => {
  try {
    const Contract = require('../models/Contract');
    
    const contract = await Contract.findOne({
      _id: req.params.contractId,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Extract contract data for risk analysis
    const contractData = {
      contractType: contract.contractType,
      keyPoints: contract.aiAnalysis?.keyPoints || [],
      parties: contract.requirements?.parties || [],
      terms: contract.requirements?.keyTerms || []
    };

    // Perform risk analysis
    const riskAnalysis = await aiService.performRiskAnalysis(contractData);
    const recommendations = await aiService.generateRecommendations(riskAnalysis, contract.contractType);

    res.json({
      success: true,
      contractId: contract._id,
      contractType: contract.contractType,
      riskAnalysis,
      recommendations,
      summary: {
        overallRisk: riskAnalysis.overallRisk,
        riskPercentage: riskAnalysis.riskPercentage,
        riskFactors: riskAnalysis.riskFactors?.length || 0,
        recommendations: recommendations.recommendations?.length || 0
      }
    });
  } catch (error) {
    console.error('Error getting contract risk assessment:', error);
    res.status(500).json({ 
      error: 'Failed to get risk assessment',
      message: error.message 
    });
  }
});

// Update risk analysis for contract
router.put('/contract/:contractId', auth, async (req, res) => {
  try {
    const Contract = require('../models/Contract');
    
    const contract = await Contract.findOne({
      _id: req.params.contractId,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const { riskAnalysis, recommendations } = req.body;

    // Update contract with new risk analysis
    contract.aiAnalysis = {
      ...contract.aiAnalysis,
      riskAssessment: riskAnalysis
    };

    if (recommendations) {
      contract.aiAnalysis.recommendations = recommendations.recommendations || [];
    }

    contract.metadata.updatedAt = new Date();
    await contract.save();

    res.json({
      success: true,
      message: 'Risk analysis updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating risk analysis:', error);
    res.status(500).json({ 
      error: 'Failed to update risk analysis',
      message: error.message 
    });
  }
});

// Get risk statistics for user
router.get('/stats/user', auth, async (req, res) => {
  try {
    const Contract = require('../models/Contract');
    
    const contracts = await Contract.find({ user: req.user._id });

    const riskStats = {
      totalContracts: contracts.length,
      averageRisk: 0,
      riskDistribution: {
        low: 0,      // 0-25%
        medium: 0,   // 26-50%
        high: 0,     // 51-75%
        critical: 0  // 76-100%
      },
      byContractType: {}
    };

    let totalRisk = 0;
    let contractsWithRisk = 0;

    contracts.forEach(contract => {
      const riskPercentage = contract.aiAnalysis?.riskAssessment?.riskPercentage || 0;
      
      if (riskPercentage > 0) {
        totalRisk += riskPercentage;
        contractsWithRisk++;
      }

      // Categorize risk level
      if (riskPercentage <= 25) riskStats.riskDistribution.low++;
      else if (riskPercentage <= 50) riskStats.riskDistribution.medium++;
      else if (riskPercentage <= 75) riskStats.riskDistribution.high++;
      else riskStats.riskDistribution.critical++;

      // Group by contract type
      if (!riskStats.byContractType[contract.contractType]) {
        riskStats.byContractType[contract.contractType] = {
          count: 0,
          totalRisk: 0,
          averageRisk: 0
        };
      }

      riskStats.byContractType[contract.contractType].count++;
      riskStats.byContractType[contract.contractType].totalRisk += riskPercentage;
    });

    // Calculate averages
    if (contractsWithRisk > 0) {
      riskStats.averageRisk = Math.round(totalRisk / contractsWithRisk);
    }

    // Calculate average risk by contract type
    Object.keys(riskStats.byContractType).forEach(type => {
      const typeStats = riskStats.byContractType[type];
      if (typeStats.count > 0) {
        typeStats.averageRisk = Math.round(typeStats.totalRisk / typeStats.count);
      }
    });

    res.json({
      success: true,
      riskStats
    });
  } catch (error) {
    console.error('Error getting risk statistics:', error);
    res.status(500).json({ 
      error: 'Failed to get risk statistics',
      message: error.message 
    });
  }
});

// Compare risk between contracts
router.post('/compare', auth, [
  body('contractIds').isArray().isLength({ min: 2, max: 5 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const Contract = require('../models/Contract');
    const { contractIds } = req.body;

    const contracts = await Contract.find({
      _id: { $in: contractIds },
      user: req.user._id
    });

    if (contracts.length !== contractIds.length) {
      return res.status(400).json({ error: 'Some contracts not found' });
    }

    const comparison = contracts.map(contract => ({
      id: contract._id,
      title: contract.title,
      contractType: contract.contractType,
      riskPercentage: contract.aiAnalysis?.riskAssessment?.riskPercentage || 0,
      riskFactors: contract.aiAnalysis?.riskAssessment?.riskFactors?.length || 0,
      recommendations: contract.aiAnalysis?.recommendations?.length || 0,
      status: contract.status,
      createdAt: contract.metadata?.createdAt
    }));

    // Sort by risk percentage (highest first)
    comparison.sort((a, b) => b.riskPercentage - a.riskPercentage);

    res.json({
      success: true,
      comparison,
      summary: {
        highestRisk: comparison[0],
        lowestRisk: comparison[comparison.length - 1],
        averageRisk: Math.round(comparison.reduce((sum, c) => sum + c.riskPercentage, 0) / comparison.length)
      }
    });
  } catch (error) {
    console.error('Error comparing contracts:', error);
    res.status(500).json({ 
      error: 'Failed to compare contracts',
      message: error.message 
    });
  }
});

module.exports = router; 