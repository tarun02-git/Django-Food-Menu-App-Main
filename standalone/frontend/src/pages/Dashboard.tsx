import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  Add,
  Description,
  Assessment,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Warning,
  Error
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useContract } from '../contexts/ContractContext';
import axios from 'axios';

interface DashboardStats {
  totalContracts: number;
  drafts: number;
  reviews: number;
  finals: number;
  archived: number;
  averageRisk: number;
  byType: Array<{ _id: string; count: number }>;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { contracts, fetchContracts } = useContract();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        await fetchContracts();
        
        // Fetch statistics
        const statsResponse = await axios.get('/api/contracts/stats/overview');
        setStats(statsResponse.data);
      } catch (error: any) {
        setError(error.response?.data?.error || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [fetchContracts]);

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

  const recentContracts = contracts.slice(0, 5);

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Welcome back, {user?.name}!
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/wizard')}
        >
          New Contract
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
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
                    {stats?.overview?.total || 0}
                  </Typography>
                </Box>
                <Description color="primary" sx={{ fontSize: 40 }} />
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
                    Drafts
                  </Typography>
                  <Typography variant="h4">
                    {stats?.overview?.drafts || 0}
                  </Typography>
                </Box>
                <Description color="warning" sx={{ fontSize: 40 }} />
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
                    In Review
                  </Typography>
                  <Typography variant="h4">
                    {stats?.overview?.reviews || 0}
                  </Typography>
                </Box>
                <Assessment color="info" sx={{ fontSize: 40 }} />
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
                    Finalized
                  </Typography>
                  <Typography variant="h4">
                    {stats?.overview?.finals || 0}
                  </Typography>
                </Box>
                <CheckCircle color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Contracts */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Contracts
            </Typography>
            {recentContracts.length === 0 ? (
              <Typography color="textSecondary" sx={{ textAlign: 'center', py: 4 }}>
                No contracts yet. Create your first contract to get started!
              </Typography>
            ) : (
              <List>
                {recentContracts.map((contract) => (
                  <ListItem
                    key={contract._id}
                    button
                    onClick={() => navigate(`/contract/${contract._id}`)}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, mb: 1 }}
                  >
                    <ListItemIcon>
                      <Description />
                    </ListItemIcon>
                    <ListItemText
                      primary={contract.title}
                      secondary={`${contract.contractType} • Created ${new Date(contract.metadata.createdAt).toLocaleDateString()}`}
                    />
                    <Chip
                      label={contract.status}
                      color={getStatusColor(contract.status) as any}
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Quick Actions & Stats */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={() => navigate('/wizard')}
                fullWidth
              >
                Create New Contract
              </Button>
              <Button
                variant="outlined"
                startIcon={<Assessment />}
                onClick={() => navigate('/risk-analysis')}
                fullWidth
              >
                Risk Analysis
              </Button>
            </Box>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contract Types
            </Typography>
            {stats?.byType?.map((type) => (
              <Box key={type._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                  {type._id}
                </Typography>
                <Typography variant="body2" color="primary">
                  {type.count}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard; 