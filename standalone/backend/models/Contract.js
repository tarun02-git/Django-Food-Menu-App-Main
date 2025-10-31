const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  contractType: {
    type: String,
    required: true,
    enum: [
      'employment',
      'partnership',
      'service',
      'lease',
      'purchase',
      'nda',
      'licensing',
      'franchise',
      'joint-venture',
      'merger',
      'custom'
    ]
  },
  status: {
    type: String,
    enum: ['draft', 'review', 'final', 'archived'],
    default: 'draft'
  },
  requirements: {
    parties: [{
      name: String,
      type: {
        type: String,
        enum: ['client', 'counterparty', 'third-party']
      },
      role: String,
      contact: {
        email: String,
        phone: String,
        address: String
      }
    }],
    contractDetails: {
      effectiveDate: Date,
      terminationDate: Date,
      jurisdiction: String,
      governingLaw: String,
      currency: String,
      value: Number
    },
    keyTerms: [{
      category: String,
      description: String,
      importance: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      }
    }],
    specialRequirements: [String],
    attachments: [{
      filename: String,
      url: String,
      type: String
    }]
  },
  aiAnalysis: {
    questions: [{
      question: String,
      answer: String,
      category: String,
      importance: Number
    }],
    keyPoints: [{
      point: String,
      category: String,
      priority: Number
    }],
    riskAssessment: {
      overallRisk: Number,
      riskFactors: [{
        factor: String,
        riskLevel: Number,
        description: String,
        recommendations: [String]
      }],
      riskPercentage: Number
    },
    recommendations: [{
      category: String,
      recommendation: String,
      priority: String,
      implementation: String
    }]
  },
  draft: {
    content: String,
    sections: [{
      title: String,
      content: String,
      order: Number
    }],
    version: {
      type: Number,
      default: 1
    },
    lastModified: Date
  },
  bias: {
    selectedBias: {
      type: String,
      enum: ['client', 'neutral', 'counterparty'],
      default: 'neutral'
    },
    biasExplanation: String,
    modifications: [{
      section: String,
      originalText: String,
      modifiedText: String,
      reason: String
    }]
  },
  metadata: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    totalTime: Number,
    aiInteractions: Number
  }
}, {
  timestamps: true
});

// Update the updatedAt field on save
contractSchema.pre('save', function(next) {
  this.metadata.updatedAt = new Date();
  next();
});

// Index for better query performance
contractSchema.index({ user: 1, status: 1 });
contractSchema.index({ contractType: 1 });
contractSchema.index({ 'metadata.createdAt': -1 });

module.exports = mongoose.model('Contract', contractSchema); 