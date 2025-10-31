import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import { ContractProvider } from './contexts/ContractContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ContractWizard from './pages/ContractWizard';
import ContractDetails from './pages/ContractDetails';
import RiskAnalysis from './pages/RiskAnalysis';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <ContractProvider>
        <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
          <Container maxWidth="xl" sx={{ py: 2 }}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="wizard" element={<ContractWizard />} />
                <Route path="contract/:id" element={<ContractDetails />} />
                <Route path="risk-analysis" element={<RiskAnalysis />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Routes>
          </Container>
        </Box>
      </ContractProvider>
    </AuthProvider>
  );
}

export default App; 