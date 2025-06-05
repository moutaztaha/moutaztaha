import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../services/api';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.get('/dashboard/stats');
        setDashboardData(response.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
        setError(err.response?.data?.message || err.message || 'Could not load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) return <p>Loading dashboard...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;

  // Default empty chart data to prevent errors if API fails to return structure
  const emptyChartData = { labels: [], datasets: [{ data: [] }] };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Top Items by Quantity' },
    },
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Stock Status Distribution' },
    },
  };

  return (
    <div>
      <h2>Dashboard</h2>
      {currentUser && (
        <p>Welcome, {currentUser.username}! (Role: {currentUser.role})</p>
      )}

      {dashboardData ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px', marginTop: '20px' }}>
          <div style={{ maxWidth: '600px', margin: 'auto' }}>
            <h3>Item Quantities</h3>
            {dashboardData.barChartData && dashboardData.barChartData.labels ? (
              <Bar options={barChartOptions} data={dashboardData.barChartData} />
            ) : <p>No data available for item quantities chart.</p>}
          </div>
          <div style={{ maxWidth: '400px', margin: 'auto' }}>
            <h3>Stock Status</h3>
            {dashboardData.doughnutChartData && dashboardData.doughnutChartData.labels ? (
              <Doughnut options={doughnutChartOptions} data={dashboardData.doughnutChartData} />
            ) : <p>No data available for stock status chart.</p>}
          </div>
          <p style={{ textAlign: 'center', marginTop: '20px' }}>Total distinct items: {dashboardData.totalItems ?? 'N/A'}</p>
        </div>
      ) : (
        <p>No dashboard data loaded.</p>
      )}
    </div>
  );
};

export default DashboardPage;
