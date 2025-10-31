const express = require('express');
const { body, validationResult } = require('express-validator');
const Contract = require('../models/Contract');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all contracts for user
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, contractType } = req.query;
    
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (contractType) filter.contractType = contractType;

    const contracts = await Contract.find(filter)
      .sort({ 'metadata.createdAt': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const total = await Contract.countDocuments(filter);

    res.json({
      contracts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching contracts:', error);
    res.status(500).json({ error: 'Failed to fetch contracts' });
  }
});

// Get single contract
router.get('/:id', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'name email');

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    res.json({ contract });
  } catch (error) {
    console.error('Error fetching contract:', error);
    res.status(500).json({ error: 'Failed to fetch contract' });
  }
});

// Create new contract
router.post('/', auth, [
  body('title').notEmpty().trim(),
  body('contractType').isIn([
    'employment', 'partnership', 'service', 'lease', 'purchase',
    'nda', 'licensing', 'franchise', 'joint-venture', 'merger', 'custom'
  ])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, contractType, requirements } = req.body;

    const contract = new Contract({
      user: req.user._id,
      title,
      contractType,
      requirements: requirements || {},
      status: 'draft'
    });

    await contract.save();

    res.status(201).json({
      message: 'Contract created successfully',
      contract
    });
  } catch (error) {
    console.error('Error creating contract:', error);
    res.status(500).json({ error: 'Failed to create contract' });
  }
});

// Update contract
router.put('/:id', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const {
      title,
      requirements,
      aiAnalysis,
      draft,
      bias,
      status
    } = req.body;

    if (title) contract.title = title;
    if (requirements) contract.requirements = { ...contract.requirements, ...requirements };
    if (aiAnalysis) contract.aiAnalysis = { ...contract.aiAnalysis, ...aiAnalysis };
    if (draft) contract.draft = { ...contract.draft, ...draft };
    if (bias) contract.bias = { ...contract.bias, ...bias };
    if (status) contract.status = status;

    contract.metadata.updatedAt = new Date();
    await contract.save();

    res.json({
      message: 'Contract updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating contract:', error);
    res.status(500).json({ error: 'Failed to update contract' });
  }
});

// Update contract requirements
router.put('/:id/requirements', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const { requirements } = req.body;
    contract.requirements = { ...contract.requirements, ...requirements };
    contract.metadata.updatedAt = new Date();

    await contract.save();

    res.json({
      message: 'Contract requirements updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating requirements:', error);
    res.status(500).json({ error: 'Failed to update requirements' });
  }
});

// Update AI analysis
router.put('/:id/ai-analysis', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const { aiAnalysis } = req.body;
    contract.aiAnalysis = { ...contract.aiAnalysis, ...aiAnalysis };
    contract.metadata.updatedAt = new Date();

    await contract.save();

    res.json({
      message: 'AI analysis updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating AI analysis:', error);
    res.status(500).json({ error: 'Failed to update AI analysis' });
  }
});

// Update contract draft
router.put('/:id/draft', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const { draft } = req.body;
    contract.draft = { ...contract.draft, ...draft };
    contract.draft.version = (contract.draft.version || 1) + 1;
    contract.draft.lastModified = new Date();
    contract.metadata.updatedAt = new Date();

    await contract.save();

    res.json({
      message: 'Contract draft updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating draft:', error);
    res.status(500).json({ error: 'Failed to update draft' });
  }
});

// Update bias selection
router.put('/:id/bias', auth, async (req, res) => {
  try {
    const contract = await Contract.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    const { bias } = req.body;
    contract.bias = { ...contract.bias, ...bias };
    contract.metadata.updatedAt = new Date();

    await contract.save();

    res.json({
      message: 'Bias selection updated successfully',
      contract
    });
  } catch (error) {
    console.error('Error updating bias:', error);
    res.status(500).json({ error: 'Failed to update bias selection' });
  }
});

// Delete contract
router.delete('/:id', auth, async (req, res) => {
  try {
    const contract = await Contract.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    res.json({ message: 'Contract deleted successfully' });
  } catch (error) {
    console.error('Error deleting contract:', error);
    res.status(500).json({ error: 'Failed to delete contract' });
  }
});

// Get contract statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = await Contract.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          drafts: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          reviews: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
          finals: { $sum: { $cond: [{ $eq: ['$status', 'final'] }, 1, 0] } },
          archived: { $sum: { $cond: [{ $eq: ['$status', 'archived'] }, 1, 0] } }
        }
      }
    ]);

    const typeStats = await Contract.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$contractType',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overview: stats[0] || { total: 0, drafts: 0, reviews: 0, finals: 0, archived: 0 },
      byType: typeStats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router; 