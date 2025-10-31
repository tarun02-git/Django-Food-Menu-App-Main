import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  ExpandMore,
  Description,
  Assessment,
  Security,
  Edit,
  Save,
  Cancel,
  Info,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import axios from 'axios';

const ContractDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [editedDraft, setEditedDraft] = useState('');

  useEffect(() => {
    const fetchContract = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/contracts/${id}`);
        setContract(response.data.contract);
        setEditedDraft(response.data.contract.draft?.content || '');
      } catch (error: any) {
        setError(error.response?.data?.error || 'Failed to fetch contract');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchContract();
    }
  }, [id]);

  const handleSaveDraft = async () => {
    try {
      setLoading(true);
      await axios.put(`/api/contracts/${id}/draft`, {
        draft: {
          content: editedDraft,
          version: (contract.draft?.version || 1) + 1,
          lastModified: new Date()
        }
      });
      
      setContract(prev => ({
        ...prev,
        draft: {
          ...prev.draft,
          content: editedDraft,
          version: (prev.draft?.version || 1) + 1,
          lastModified: new Date()
        }
      }));
      
      setEditing(false);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'default';
      case 'review': return 'warning';
      case 'final': return 'success';
      case 'archived': return 'info';
      default: return 'default';
    }
  };

  const getRiskColor = (risk: number) => {
    if (risk <= 25) return 'success';
    if (risk <= 50) return 'warning';
    if (risk <= 75) return 'error';
    return 'error';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  if (!contract) {
    return (
      <Alert severity="warning">
        Contract not found
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {contract.title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Chip
            label={contract.contractType}
            color="primary"
            variant="outlined"
          />
          <Chip
            label={contract.status}
            color={getStatusColor(contract.status) as any}
          />
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Contract Overview */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Contract Overview
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="textSecondary">
                  Created: {new Date(contract.metadata.createdAt).toLocaleDateString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Last Updated: {new Date(contract.metadata.updatedAt).toLocaleDateString()}
                </Typography>
                {contract.draft?.version && (
                  <Typography variant="body2" color="textSecondary">
                    Version: {contract.draft.version}
                  </Typography>
                )}
              </Box>

              {contract.aiAnalysis?.riskAssessment && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Risk Assessment
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" color="error" sx={{ mr: 1 }}>
                      {contract.aiAnalysis.riskAssessment.overallRisk}%
                    </Typography>
                    {contract.aiAnalysis.riskAssessment.overallRisk <= 25 && <CheckCircle color="success" />}
                    {contract.aiAnalysis.riskAssessment.overallRisk > 25 && contract.aiAnalysis.riskAssessment.overallRisk <= 50 && <Warning color="warning" />}
                    {contract.aiAnalysis.riskAssessment.overallRisk > 50 && <Security color="error" />}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">
                Contract Draft
              </Typography>
              <Button
                variant="outlined"
                startIcon={editing ? <Save /> : <Edit />}
                onClick={editing ? handleSaveDraft : () => setEditing(true)}
                disabled={loading}
              >
                {editing ? 'Save' : 'Edit'}
              </Button>
            </Box>

            {editing ? (
              <Box>
                <TextField
                  fullWidth
                  multiline
                  rows={20}
                  value={editedDraft}
                  onChange={(e) => setEditedDraft(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleSaveDraft}
                    disabled={loading}
                  >
                    Save Changes
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setEditing(false);
                      setEditedDraft(contract.draft?.content || '');
                    }}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            ) : (
              <Paper sx={{ p: 3, maxHeight: 500, overflow: 'auto', backgroundColor: 'grey.50' }}>
                <Typography variant="body1" component="pre" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                  {contract.draft?.content || 'No draft content available'}
                </Typography>
              </Paper>
            )}
          </Paper>
        </Grid>

        {/* AI Analysis */}
        <Grid item xs={12}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="h6">AI Analysis</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                {/* Questions and Answers */}
                {contract.aiAnalysis?.questions && (
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom>
                      Questions & Answers
                    </Typography>
                    <List dense>
                      {contract.aiAnalysis.questions.map((qa: any, index: number) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <Info color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={qa.question}
                            secondary={qa.answer}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                )}

                {/* Key Points */}
                {contract.aiAnalysis?.keyPoints && (
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" gutterBottom>
                      Key Points
                    </Typography>
                    <List dense>
                      {contract.aiAnalysis.keyPoints.map((point: any, index: number) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <Description color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={point.point}
                            secondary={`Priority: ${point.priority}/5 • Category: ${point.category}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                )}

                {/* Risk Factors */}
                {contract.aiAnalysis?.riskAssessment?.riskFactors && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Risk Factors
                    </Typography>
                    <List>
                      {contract.aiAnalysis.riskAssessment.riskFactors.map((factor: any, index: number) => (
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
                  </Grid>
                )}

                {/* Recommendations */}
                {contract.aiAnalysis?.recommendations && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" gutterBottom>
                      Recommendations
                    </Typography>
                    <List>
                      {contract.aiAnalysis.recommendations.map((rec: any, index: number) => (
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
                  </Grid>
                )}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ContractDetails; 