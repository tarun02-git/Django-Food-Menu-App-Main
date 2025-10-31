import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface Contract {
  _id: string;
  title: string;
  contractType: string;
  status: string;
  requirements: any;
  aiAnalysis: any;
  draft: any;
  bias: any;
  metadata: {
    createdAt: string;
    updatedAt: string;
    totalTime?: number;
    aiInteractions?: number;
  };
  user: string;
}

interface ContractContextType {
  contracts: Contract[];
  currentContract: Contract | null;
  loading: boolean;
  error: string | null;
  fetchContracts: () => Promise<void>;
  createContract: (contractData: any) => Promise<Contract>;
  updateContract: (id: string, data: any) => Promise<void>;
  deleteContract: (id: string) => Promise<void>;
  setCurrentContract: (contract: Contract | null) => void;
  clearError: () => void;
}

const ContractContext = createContext<ContractContextType | undefined>(undefined);

export const useContract = () => {
  const context = useContext(ContractContext);
  if (context === undefined) {
    throw new Error('useContract must be used within a ContractProvider');
  }
  return context;
};

interface ContractProviderProps {
  children: ReactNode;
}

export const ContractProvider: React.FC<ContractProviderProps> = ({ children }) => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [currentContract, setCurrentContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContracts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/contracts');
      setContracts(response.data.contracts || []);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch contracts');
    } finally {
      setLoading(false);
    }
  };

  const createContract = async (contractData: any): Promise<Contract> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/contracts', contractData);
      const newContract = response.data.contract;
      setContracts(prev => [newContract, ...prev]);
      return newContract;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to create contract';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateContract = async (id: string, data: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.put(`/api/contracts/${id}`, data);
      const updatedContract = response.data.contract;
      
      setContracts(prev => 
        prev.map(contract => 
          contract._id === id ? updatedContract : contract
        )
      );
      
      if (currentContract?._id === id) {
        setCurrentContract(updatedContract);
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to update contract');
    } finally {
      setLoading(false);
    }
  };

  const deleteContract = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await axios.delete(`/api/contracts/${id}`);
      setContracts(prev => prev.filter(contract => contract._id !== id));
      
      if (currentContract?._id === id) {
        setCurrentContract(null);
      }
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to delete contract');
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: ContractContextType = {
    contracts,
    currentContract,
    loading,
    error,
    fetchContracts,
    createContract,
    updateContract,
    deleteContract,
    setCurrentContract,
    clearError
  };

  return (
    <ContractContext.Provider value={value}>
      {children}
    </ContractContext.Provider>
  );
}; 