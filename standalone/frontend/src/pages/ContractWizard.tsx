import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  Paper,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  ExpandMore,
  CheckCircle,
  Warning,
  Error,
  Info,
  Assessment,
  Description,
  Security
} from '@mui/icons-material';
import axios from 'axios';
import { useContract } from '../contexts/ContractContext';

interface Question {
  question: string;
  category: string;
  importance: number;
  followUp?: string;
}

interface KeyPoint {
  point: string;
  category: string;
  priority: number;
  action: string;
}

interface RiskFactor {
  factor: string;
  category: string;
  riskLevel: number;
  probability: string;
  impact: string;
  description: string;
  mitigation: string[];
  recommendations: string[];
}

interface Recommendation {
  category: string;
  recommendation: string;
  priority: string;
  implementation: string;
  benefit: string;
}

const steps = ['Contract Setup', 'AI Questions', 'Risk Analysis', 'Bias Selection', 'Generate Draft'];

const ContractWizard: React.FC = () => {
  const navigate = useNavigate();
  const { createContract } = useContract();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Contract Setup
  const [contractData, setContractData] = useState({
    title: '',
    contractType: '',
    initialContext: ''
  });

  // Step 2: AI Questions
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [keyPoints, setKeyPoints] = useState<KeyPoint[]>([]);

  // Step 3: Risk Analysis
  const [riskAnalysis, setRiskAnalysis] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  // Step 4: Bias Selection
  const [selectedBias, setSelectedBias] = useState('neutral');

  // Step 5: Draft
  const [draft, setDraft] = useState('');

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleContractDataChange = (field: string, value: string) => {
    setContractData(prev => ({ ...prev, [field]: value }));
  };

  const generateQuestions = async () => {
    if (!contractData.contractType) {
      setError('Please select a contract type');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/ai/questions', {
        contractType: contractData.contractType,
        initialContext: contractData.initialContext
      });

      setQuestions(response.data.questions);
      setAnswers(new Array(response.data.questions.length).fill(''));
      handleNext();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const analyzeAnswers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/ai/analyze', {
        contractType: contractData.contractType,
        questions: questions.map(q => q.question),
        answers
      });

      setKeyPoints(response.data.analysis.keyPoints || []);
      
      // Perform risk analysis
      const riskResponse = await axios.post('/api/ai/risk-analysis', {
        contractData: {
          contractType: contractData.contractType,
          keyPoints: response.data.analysis.keyPoints,
          parties: response.data.analysis.parties || [],
          terms: response.data.analysis.requiredClauses || []
        }
      });

      setRiskAnalysis(riskResponse.data.riskAnalysis);
      
      // Generate recommendations
      const recResponse = await axios.post('/api/ai/recommendations', {
        riskAnalysis: riskResponse.data.riskAnalysis,
        contractType: contractData.contractType
      });

      setRecommendations(recResponse.data.recommendations.recommendations || []);
      handleNext();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to analyze answers');
    } finally {
      setLoading(false);
    }
  };

  const generateDraft = async () => {
    setLoading(true);
    setError('');

    try {
      const contractDataForDraft = {
        contractType: contractData.contractType,
        parties: keyPoints.filter(kp => kp.category === 'parties'),
        keyTerms: keyPoints.filter(kp => kp.category === 'terms'),
        riskAnalysis
      };

      const response = await axios.post('/api/ai/generate-draft', {
        contractData: contractDataForDraft,
        bias: selectedBias
      });

      setDraft(response.data.draft);
      handleNext();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to generate draft');
    } finally {
      setLoading(false);
    }
  };

  const saveContract = async () => {
    setLoading(true);
    setError('');

    try {
      const newContract = await createContract({
        title: contractData.title,
        contractType: contractData.contractType,
        requirements: {
          initialContext: contractData.initialContext
        },
        aiAnalysis: {
          questions: questions.map((q, i) => ({
            question: q.question,
            answer: answers[i],
            category: q.category,
            importance: q.importance
          })),
          keyPoints,
          riskAssessment: riskAnalysis,
          recommendations
        },
        draft: {
          content: draft,
          version: 1,
          lastModified: new Date()
        },
        bias: {
          selectedBias,
          biasExplanation: `Contract drafted with ${selectedBias} bias`
        }
      });

      navigate(`/contract/${newContract._id}`);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to save contract');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Contract Setup
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Contract Title"
                  value={contractData.title}
                  onChange={(e) => handleContractDataChange('title', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Contract Type</InputLabel>
                  <Select
                    value={contractData.contractType}
                    label="Contract Type"
                    onChange={(e) => handleContractDataChange('contractType', e.target.value)}
                  >
                    <MenuItem value="employment">Employment Contract</MenuItem>
                    <MenuItem value="partnership">Partnership Agreement</MenuItem>
                    <MenuItem value="service">Service Agreement</MenuItem>
                    <MenuItem value="lease">Lease Agreement</MenuItem>
                    <MenuItem value="purchase">Purchase Agreement</MenuItem>
                    <MenuItem value="nda">Non-Disclosure Agreement</MenuItem>
                    <MenuItem value="licensing">Licensing Agreement</MenuItem>
                    <MenuItem value="franchise">Franchise Agreement</MenuItem>
                    <MenuItem value="joint-venture">Joint Venture Agreement</MenuItem>
                    <MenuItem value="merger">Merger Agreement</MenuItem>
                    <MenuItem value="custom">Custom Contract</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Initial Context (Optional)"
                  value={contractData.initialContext}
                  onChange={(e) => handleContractDataChange('initialContext', e.target.value)}
                  placeholder="Describe any specific requirements or context for this contract..."
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              AI Questions ({currentQuestionIndex + 1} of {questions.length})
            </Typography>
            
            {questions.length > 0 && (
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {questions[currentQuestionIndex]?.question}
                  </Typography>
                  <Chip 
                    label={questions[currentQuestionIndex]?.category}
                    color="primary"
                    size="small"
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Your Answer"
                    value={answers[currentQuestionIndex] || ''}
                    onChange={(e) => handleAnswerChange(currentQuestionIndex, e.target.value)}
                    placeholder="Provide detailed information..."
                  />
                </CardContent>
              </Card>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              >
                Previous
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  if (currentQuestionIndex < questions.length - 1) {
                    setCurrentQuestionIndex(prev => prev + 1);
                  } else {
                    analyzeAnswers();
                  }
                }}
                disabled={!answers[currentQuestionIndex]?.trim()}
              >
                {currentQuestionIndex < questions.length - 1 ? 'Next' : 'Analyze'}
              </Button>
            </Box>

            <LinearProgress 
              variant="determinate" 
              value={(currentQuestionIndex + 1) / questions.length * 100} 
            />
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Risk Analysis
            </Typography>

            {riskAnalysis && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Overall Risk Assessment
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h4" color="error" sx={{ mr: 1 }}>
                          {riskAnalysis.overallRisk}%
                        </Typography>
                        {riskAnalysis.overallRisk <= 25 && <CheckCircle color="success" />}
                        {riskAnalysis.overallRisk > 25 && riskAnalysis.overallRisk <= 50 && <Warning color="warning" />}
                        {riskAnalysis.overallRisk > 50 && <Error color="error" />}
                      </Box>
                      <Typography variant="body2" color="textSecondary">
                        {riskAnalysis.summary}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Key Points Extracted
                      </Typography>
                      <List dense>
                        {keyPoints.slice(0, 5).map((point, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Info color="primary" />
                            </ListItemIcon>
                            <ListItemText 
                              primary={point.point}
                              secondary={`Priority: ${point.priority}/5`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography variant="h6">Risk Factors</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List>
                        {riskAnalysis.riskFactors?.map((factor: RiskFactor, index: number) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Security color="error" />
                            </ListItemIcon>
                            <ListItemText
                              primary={factor.factor}
                              secondary={`Risk Level: ${factor.riskLevel}/10 • Probability: ${factor.probability} • Impact: ${factor.impact}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                </Grid>

                <Grid item xs={12}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography variant="h6">Recommendations</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <List>
                        {recommendations.map((rec, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <Assessment color="primary" />
                            </ListItemIcon>
                            <ListItemText
                              primary={rec.recommendation}
                              secondary={`Priority: ${rec.priority} • Category: ${rec.category}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              </Grid>
            )}
          </Box>
        );

      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Bias Selection
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Choose the perspective for your contract draft. This will influence how the contract is written.
            </Typography>

            <FormControl component="fieldset">
              <FormLabel component="legend">Select Bias</FormLabel>
              <RadioGroup
                value={selectedBias}
                onChange={(e) => setSelectedBias(e.target.value)}
              >
                <FormControlLabel
                  value="client"
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="subtitle1">Client-Focused</Typography>
                      <Typography variant="body2" color="textSecondary">
                        Draft emphasizes client protections and favorable terms
                      </Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                  value="neutral"
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="subtitle1">Neutral</Typography>
                      <Typography variant="body2" color="textSecondary">
                        Balanced approach with fair terms for all parties
                      </Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                  value="counterparty"
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="subtitle1">Counterparty-Focused</Typography>
                      <Typography variant="body2" color="textSecondary">
                        Draft emphasizes counterparty protections and favorable terms
                      </Typography>
                    </Box>
                  }
                />
              </RadioGroup>
            </FormControl>
          </Box>
        );

      case 4:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Generated Contract Draft
            </Typography>
            
            <Paper sx={{ p: 3, mb: 3, maxHeight: 400, overflow: 'auto' }}>
              <Typography variant="body1" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                {draft}
              </Typography>
            </Paper>

            <Alert severity="info" sx={{ mb: 2 }}>
              Review the generated draft carefully. You can edit it after saving the contract.
            </Alert>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Contract Wizard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CircularProgress size={20} sx={{ mr: 2 }} />
            <Typography>Processing...</Typography>
          </Box>
        )}

        {renderStepContent(activeStep)}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            disabled={activeStep === 0 || loading}
            onClick={handleBack}
          >
            Back
          </Button>
          <Box>
            {activeStep === 0 && (
              <Button
                variant="contained"
                onClick={generateQuestions}
                disabled={!contractData.title || !contractData.contractType || loading}
              >
                Generate Questions
              </Button>
            )}
            {activeStep === 3 && (
              <Button
                variant="contained"
                onClick={generateDraft}
                disabled={loading}
              >
                Generate Draft
              </Button>
            )}
            {activeStep === 4 && (
              <Button
                variant="contained"
                onClick={saveContract}
                disabled={loading}
              >
                Save Contract
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default ContractWizard; 