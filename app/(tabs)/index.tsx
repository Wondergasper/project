import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import HouseholdIndex from './household-index';
import CollectorJobs from './collector-index';
import RecyclerIncoming from './recycler-index';

export default function Index() {
  const { profile } = useAuth();

  if (!profile) {
    return null; // or loading component
  }

  switch (profile.role) {
    case 'collector':
      return <CollectorJobs />;
    case 'recycler':
      return <RecyclerIncoming />;
    default:
      return <HouseholdIndex />;
  }
}