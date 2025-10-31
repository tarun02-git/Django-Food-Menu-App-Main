import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import {
  ExpandMore,
  Assessment,
  Security,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Warning,
  Error,
  Compare
} from '@mui/icons-material';
import { useContract } from '../contexts/ContractContext';
import axios from 'axios';

const RiskAnalysis: React.FC = () => {
  const { contracts } = useContract();
  const [riskStats, setRiskStats] = useState<any>(null);
  const [selectedContracts, setSelectedContracts] = useState<string[]>([]);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRiskStats();
  }, []);

  const fetchRiskStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/risk/stats/user');
      setRiskStats(response.data.riskStats);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch risk statistics');
    } finally {
      setLoading(false);
    }
  };

  const compareContracts = async () => {
    if (selectedContracts.length < 2) {
      setError('Please select at least 2 contracts to compare');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/api/risk/compare', {
        contractIds: selectedContracts
      });
      setComparison(response.data);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to compare contracts');
    } finally {
      setLoading(false);
    }
  };

  const handleContractSelection = (contractId: string) => {
    setSelectedContracts(prev => 
      prev.includes(contractId)
        ? prev.filter(id => id !== contractId)
        : [...prev, contractId]
    );
  };

  const getRiskColor = (risk: number) => {
    if (risk <= 25) return 'success';
    if (risk <= 50) return 'warning';
    if (risk <= 75) return 'error';
    return 'error';
  };

  const getRiskIcon = (risk: number) => {
    if (risk <= 25) return <CheckCircle color="success" />;
    if (risk <= 50) return <Warning color="warning" />;
    return <Error color="error" />;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Risk Analysis
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Risk Statistics */}
      {riskStats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Contracts
                    </Typography>
                    <Typography variant="h4">
                      {riskStats.totalContracts}
                    </Typography>
                  </Box>
                  <Assessment color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Average Risk
                    </Typography>
                    <Typography variant="h4">
                      {riskStats.averageRisk}%
                    </Typography>
                  </Box>
                  <Security color="error" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Low Risk
                    </Typography>
                    <Typography variant="h4">
                      {riskStats.riskDistribution.low}
                    </Typography>
                  </Box>
                  <CheckCircle color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      High Risk
                    </Typography>
                    <Typography variant="h4">
                      {riskStats.riskDistribution.high + riskStats.riskDistribution.critical}
                    </Typography>
                  </Box>
                  <Error color="error" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Risk by Contract Type */}
      {riskStats?.byContractType && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Risk by Contract Type
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(riskStats.byContractType).map(([type, stats]: [string, any]) => (
              <Grid item xs={12} sm={6} md={4} key={type}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                      {type}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography variant="h6" color="error" sx={{ mr: 1 }}>
                        {stats.averageRisk}%
                      </Typography>
                      {getRiskIcon(stats.averageRisk)}
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      {stats.count} contracts
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      {/* Contract Comparison */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Contract Comparison
        </Typography>
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Select contracts to compare their risk profiles:
          </Typography>
          
          <Grid container spacing={2}>
            {contracts.map((contract) => (
              <Grid item xs={12} sm={6} md={4} key={contract._id}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedContracts.includes(contract._id)}
                      onChange={() => handleContractSelection(contract._id)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="subtitle2">
                        {contract.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {contract.contractType} • {contract.status}
                      </Typography>
                      {contract.aiAnalysis?.riskAssessment && (
                        <Chip
                          label={`${contract.aiAnalysis.riskAssessment.overallRisk}% risk`}
                          color={getRiskColor(contract.aiAnalysis.riskAssessment.overallRisk) as any}
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Box>
                  }
                />
              </Grid>
            ))}
          </Grid>

          <Button
            variant="contained"
            startIcon={<Compare />}
            onClick={compareContracts}
            disabled={selectedContracts.length < 2 || loading}
            sx={{ mt: 2 }}
          >
            Compare Selected Contracts
          </Button>
        </Box>

        {comparison && (
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="h6">Comparison Results</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Summary
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <TrendingUp color="error" />
                      </ListItemIcon>
                      <ListItemText
                        primary="Highest Risk"
                        secondary={`${comparison.summary.highestRisk.title} (${comparison.summary.highestRisk.riskPercentage}%)`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <TrendingDown color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary="Lowest Risk"
                        secondary={`${comparison.summary.lowestRisk.title} (${comparison.summary.lowestRisk.riskPercentage}%)`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <Assessment color="primary" />
                      </ListItemIcon>
                      <ListItemText
                        primary="Average Risk"
                        secondary={`${comparison.summary.averageRisk}%`}
                      />
                    </ListItem>
                  </List>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Detailed Comparison
                  </Typography>
                  <List dense>
                    {comparison.comparison.map((contract: any, index: number) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          {getRiskIcon(contract.riskPercentage)}
                        </ListItemIcon>
                        <ListItemText
                          primary={contract.title}
                          secondary={`${contract.contractType} • ${contract.riskPercentage}% risk • ${contract.riskFactors} factors`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}
      </Paper>
    </Box>
  );
};

export default RiskAnalysis; 